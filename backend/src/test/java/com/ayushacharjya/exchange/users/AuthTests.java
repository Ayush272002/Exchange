package com.ayushacharjya.exchange.users;

import com.ayushacharjya.exchange.Browser;
import com.ayushacharjya.exchange.TestcontainersConfiguration;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpRequest.BodyPublishers;
import java.net.http.HttpResponse.BodyHandlers;
import java.util.ArrayList;
import java.util.Locale;
import java.util.UUID;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

import static org.assertj.core.api.Assertions.assertThat;

@Import(TestcontainersConfiguration.class)
@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class AuthTests {

    static final String PASSWORD = "correct horse battery";

    @LocalServerPort int port;
    @Autowired JdbcClient jdbc;

    final String email = "user-" + UUID.randomUUID() + "@example.com";

    @Test
    void registerLoginAndLogout() throws Exception {
        var browser = browser();
        assertThat(browser.register(email, PASSWORD).statusCode()).isEqualTo(201);
        assertThat(browser.get("/api/v1/auth/me").statusCode()).isEqualTo(401);

        assertThat(browser.login(email, PASSWORD).statusCode()).isEqualTo(204);
        var me = browser.get("/api/v1/auth/me");
        assertThat(me.statusCode()).isEqualTo(200);
        assertThat(me.body()).contains(email).doesNotContainIgnoringCase("password");

        assertThat(browser.post("/api/v1/auth/logout", "", "application/json").statusCode()).isEqualTo(204);
        assertThat(browser.get("/api/v1/auth/me").statusCode()).isEqualTo(401);
    }

    @Test
    void emailIgnoresCase() throws Exception {
        var browser = browser();
        browser.register(email.toUpperCase(Locale.ROOT), PASSWORD);
        assertThat(browser.login(email, PASSWORD).statusCode()).isEqualTo(204);
        assertThat(browser.register(email, PASSWORD).statusCode()).isEqualTo(409);
    }

    @Test
    void wrongPasswordAndUnknownEmailLookTheSame() throws Exception {
        var browser = browser();
        browser.register(email, PASSWORD);
        var wrong = browser.login(email, "not the password");
        var unknown = browser.login("nobody-" + email, PASSWORD);
        assertThat(wrong.statusCode()).isEqualTo(401);
        assertThat(unknown.statusCode()).isEqualTo(401);
        assertThat(wrong.body()).isEqualTo(unknown.body());
    }

    @Test
    void rejectsInvalidRegistrations() throws Exception {
        var browser = browser();
        assertThat(browser.register("not-an-email", PASSWORD).statusCode()).isEqualTo(400);
        assertThat(browser.register("", PASSWORD).statusCode()).isEqualTo(400);
        assertThat(browser.register("a".repeat(64) + "@" + "b.".repeat(100) + "com", PASSWORD).statusCode())
                .isEqualTo(400);
        assertThat(browser.register(email, "x".repeat(11)).statusCode()).isEqualTo(400);
        assertThat(browser.register(email, "x".repeat(73)).statusCode()).isEqualTo(400);
        assertThat(browser.register(email, "pässword-pässword").statusCode()).isEqualTo(400);
        assertThat(usersWithEmail()).isZero();
    }

    @ParameterizedTest
    @ValueSource(strings = {"", "{", "{}", "[]", "{\"email\":\"a@example.com\"}",
            "{\"password\":\"correct horse battery\"}", "{\"email\":null,\"password\":null}"})
    void rejectsMalformedBodies(String body) throws Exception {
        assertThat(browser().post("/api/v1/auth/register", body, "application/json").statusCode())
                .isEqualTo(400);
    }

    @ParameterizedTest
    @ValueSource(ints = {12, 72})
    void acceptsPasswordsAtTheLengthLimits(int length) throws Exception {
        var browser = browser();
        var password = "x".repeat(length);
        assertThat(browser.register(email, password).statusCode()).isEqualTo(201);
        assertThat(browser.login(email, password).statusCode()).isEqualTo(204);
    }

    @Test
    void passwordIsComparedExactly() throws Exception {
        var browser = browser();
        var password = "x".repeat(72);
        browser.register(email, password);
        assertThat(browser.login(email, password.toUpperCase(Locale.ROOT)).statusCode()).isEqualTo(401);
        assertThat(browser.login(email, "x".repeat(71)).statusCode()).isEqualTo(401);
        assertThat(browser.login(email, "").statusCode()).isEqualTo(401);
    }

    @ParameterizedTest
    @ValueSource(strings = {"", "' OR '1'='1", "\0"})
    void hostileLoginEmailsAreRejected(String hostile) throws Exception {
        assertThat(browser().login(hostile, PASSWORD).statusCode()).isEqualTo(401);
    }

    @Test
    void duplicateRegistrationKeepsTheOriginalPassword() throws Exception {
        var browser = browser();
        browser.register(email, PASSWORD);
        assertThat(browser.register(email, "a different password").statusCode()).isEqualTo(409);
        assertThat(browser.login(email, "a different password").statusCode()).isEqualTo(401);
        assertThat(browser.login(email, PASSWORD).statusCode()).isEqualTo(204);
    }

    @Test
    void callersCannotChooseTheirAccount() throws Exception {
        var chosen = UUID.randomUUID();
        var body = "{\"email\":\"%s\",\"password\":\"%s\",\"id\":\"%s\",\"accountId\":\"%s\"}"
                .formatted(email, PASSWORD, chosen, chosen);
        var response = browser().post("/api/v1/auth/register", body, "application/json");
        assertThat(response.statusCode()).isEqualTo(201);
        assertThat(response.body()).doesNotContain(chosen.toString());
    }

    @Test
    void onlyPublicEndpointsWorkWithoutLogin() throws Exception {
        var browser = browser();
        assertThat(browser.get("/actuator/health").statusCode()).isEqualTo(200);
        assertThat(browser.get("/actuator/env").statusCode()).isEqualTo(401);
        assertThat(browser.get("/api/v1/anything").statusCode()).isEqualTo(401);
    }

    @Test
    void usersSeeOnlyThemselves() throws Exception {
        var otherEmail = "other-" + email;
        var one = browser();
        var two = browser();
        one.register(email, PASSWORD);
        two.register(otherEmail, PASSWORD);
        one.login(email, PASSWORD);
        two.login(otherEmail, PASSWORD);
        assertThat(one.get("/api/v1/auth/me").body()).contains("\"" + email + "\"");
        assertThat(two.get("/api/v1/auth/me").body()).contains("\"" + otherEmail + "\"");

        one.post("/api/v1/auth/logout", "", "application/json");
        assertThat(two.get("/api/v1/auth/me").statusCode()).isEqualTo(200);
    }

    @Test
    void loginReplacesTheSessionAndLogoutKillsIt() throws Exception {
        var browser = browser();
        browser.register(email, PASSWORD);
        browser.login(email, PASSWORD);
        var first = browser.cookie("JSESSIONID");
        assertThat(first.isHttpOnly()).isTrue();

        browser.login(email, PASSWORD);
        var second = browser.cookie("JSESSIONID");
        assertThat(second.getValue()).isNotEqualTo(first.getValue());
        assertThat(meWithSession(first.getValue())).isEqualTo(401);
        assertThat(meWithSession(second.getValue())).isEqualTo(200);

        browser.post("/api/v1/auth/logout", "", "application/json");
        assertThat(meWithSession(second.getValue())).isEqualTo(401);
    }

    @Test
    void logoutNeedsACsrfToken() throws Exception {
        var browser = browser();
        browser.register(email, PASSWORD);
        browser.login(email, PASSWORD);
        var session = browser.cookie("JSESSIONID").getValue();
        var request = HttpRequest.newBuilder(uri("/api/v1/auth/logout"))
                .header("Cookie", "JSESSIONID=" + session).POST(BodyPublishers.noBody()).build();
        try (var client = HttpClient.newHttpClient()) {
            assertThat(client.send(request, BodyHandlers.ofString()).statusCode()).isEqualTo(403);
        }
        assertThat(meWithSession(session)).isEqualTo(200);
    }

    @Test
    void rejectsPostsWithoutACsrfToken() throws Exception {
        var request = HttpRequest.newBuilder(uri("/api/v1/auth/register"))
                .header("Content-Type", "application/json")
                .POST(BodyPublishers.ofString(Browser.credentials(email, PASSWORD))).build();
        try (var client = HttpClient.newHttpClient()) {
            assertThat(client.send(request, BodyHandlers.ofString()).statusCode()).isIn(401, 403);
        }
        assertThat(usersWithEmail()).isZero();
    }

    @Test
    void passwordIsStoredHashed() throws Exception {
        browser().register(email, PASSWORD);
        var hash = jdbc.sql("SELECT password_hash FROM users WHERE email = ?").param(email)
                .query(String.class).single();
        assertThat(hash).startsWith("{bcrypt}").doesNotContain(PASSWORD);
    }

    @Test
    @ExtendWith(OutputCaptureExtension.class)
    void logsEventsWithoutPasswordsOrEmails(CapturedOutput output) throws Exception {
        var browser = browser();
        browser.register(email, "too-short");
        browser.register(email, PASSWORD);
        browser.register(email, PASSWORD);
        browser.login(email, "not the password");
        browser.login(email, PASSWORD);
        assertThat(output).contains("Registered user", "Registration rejected", "Login failed", "Login succeeded")
                .doesNotContain(email, PASSWORD, "too-short", "not the password", "{bcrypt}");
    }

    @Test
    void concurrentRegistrationsCreateOneUser() throws Exception {
        long accountsBefore = jdbc.sql("SELECT count(*) FROM accounts").query(Long.class).single();
        int created = 0;
        try (var pool = Executors.newFixedThreadPool(8)) {
            var attempts = new ArrayList<Future<Integer>>();
            for (int i = 0; i < 8; i++) {
                attempts.add(pool.submit(() -> browser().register(email, PASSWORD).statusCode()));
            }
            for (var attempt : attempts) {
                int status = attempt.get();
                assertThat(status).isIn(201, 409);
                if (status == 201) created++;
            }
        }
        assertThat(created).isEqualTo(1);
        assertThat(usersWithEmail()).isEqualTo(1);
        long accountsAfter = jdbc.sql("SELECT count(*) FROM accounts").query(Long.class).single();
        assertThat(accountsAfter - accountsBefore).as("failed registrations leave no account").isEqualTo(1);
        long deposits = jdbc.sql("""
                        SELECT count(*) FROM ledger_entries
                        WHERE account_id = (SELECT account_id FROM users WHERE email = ?)""")
                .param(email).query(Long.class).single();
        assertThat(deposits).as("one test deposit for each asset").isEqualTo(3);
    }

    private int meWithSession(String session) throws IOException, InterruptedException {
        var request = HttpRequest.newBuilder(uri("/api/v1/auth/me"))
                .header("Cookie", "JSESSIONID=" + session).build();
        try (var client = HttpClient.newHttpClient()) {
            return client.send(request, BodyHandlers.ofString()).statusCode();
        }
    }

    private long usersWithEmail() {
        return jdbc.sql("SELECT count(*) FROM users WHERE email = ?").param(email).query(Long.class).single();
    }

    private Browser browser() {
        return new Browser(port);
    }

    private URI uri(String path) {
        return URI.create("http://localhost:" + port + path);
    }
}
