package com.ayushacharjya.exchange.orders.controller;

import com.ayushacharjya.exchange.Browser;
import com.ayushacharjya.exchange.TestcontainersConfiguration;
import com.ayushacharjya.exchange.accounts.model.Asset;
import com.ayushacharjya.exchange.accounts.service.AccountService;
import com.ayushacharjya.exchange.orders.model.Instrument;
import com.ayushacharjya.exchange.orders.model.Side;
import com.ayushacharjya.exchange.orders.service.OrderService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpRequest.BodyPublishers;
import java.net.http.HttpResponse;
import java.net.http.HttpResponse.BodyHandlers;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@Import(TestcontainersConfiguration.class)
@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class OrderControllerTests {

    static final String PASSWORD = "correct horse battery";
    static final String ORDERS = "/api/v1/orders";

    @LocalServerPort int port;
    @Autowired JdbcClient jdbc;
    @Autowired AccountService accounts;
    @Autowired OrderService orders;

    Browser browser;

    @BeforeEach
    void logIn() throws Exception {
        browser = loggedInWith(20_000);
    }

    @Test
    void placesAnOrderAndListsIt() throws Exception {
        var response = place(order(UUID.randomUUID(), "64000", "0.25"));
        assertThat(response.statusCode()).isEqualTo(202);

        var list = browser.get(ORDERS);
        assertThat(list.statusCode()).isEqualTo(200);
        assertThat(list.body()).contains(idIn(response), "\"instrument\":\"BTC_USDT\"", "\"side\":\"BUY\"",
                "\"price\":\"64000\"", "\"quantity\":\"0.25\"", "\"status\":\"PENDING\"");
    }

    @Test
    void listsTheNewestFirst() throws Exception {
        var first = idIn(place(order(UUID.randomUUID(), "100", "0.1")));
        var second = idIn(place(order(UUID.randomUUID(), "100", "0.1")));
        assertThat(browser.get(ORDERS).body()).containsSubsequence(second, first);
    }

    @Test
    void sendingAnOrderAgainGivesTheSameAnswer() throws Exception {
        var body = order(UUID.randomUUID(), "64000", "0.25");
        var first = place(body);
        var second = place(body);
        assertThat(second.statusCode()).isEqualTo(202);
        assertThat(second.body()).isEqualTo(first.body());
    }

    @Test
    void refusesAnOrderYouCannotAfford() throws Exception {
        assertThat(place(order(UUID.randomUUID(), "64000", "1")).statusCode()).isEqualTo(422);
        assertThat(browser.get(ORDERS).body()).isEqualTo("[]");
    }

    @ParameterizedTest
    @CsvSource({
            "0, 1", "-1, 1", "1, 0", "1, -1",
            "1.5, 1", "1, 0.00001",
            "1, 0.000000001", "10000000000, 1", "9999999999, 9999999999",
            "1e2147483647, 1", "1e-2147483647, 1",
            "abc, 1", "NaN, 1", "'', 1",
    })
    void refusesBadPricesAndQuantities(String price, String quantity) throws Exception {
        assertThat(place(order(UUID.randomUUID(), price, quantity)).statusCode()).isEqualTo(400);
        assertThat(browser.get(ORDERS).body()).isEqualTo("[]");
    }

    @ParameterizedTest
    @ValueSource(strings = {"", "{}", "[]", "{\"instrument\":\"DOGE_USDT\"}", "{\"clientOrderId\":\"1\"}"})
    void refusesMalformedBodies(String body) throws Exception {
        assertThat(place(body).statusCode()).isEqualTo(400);
    }

    @Test
    void needsALogin() throws Exception {
        var visitor = new Browser(port);
        assertThat(visitor.get(ORDERS).statusCode()).isEqualTo(401);
        assertThat(visitor.post(ORDERS, order(UUID.randomUUID(), "100", "0.1"), "application/json").statusCode())
                .isEqualTo(401);
    }

    @Test
    void usersSeeOnlyTheirOwnOrders() throws Exception {
        place(order(UUID.randomUUID(), "100", "0.1"));
        assertThat(loggedInWith(1).get(ORDERS).body()).isEqualTo("[]");
    }

    @Test
    void callersCannotOrderForSomeoneElse() throws Exception {
        var other = accounts.createAccount();
        var body = order(UUID.randomUUID(), "100", "0.1").replaceFirst("\\{", "{\"accountId\":\"" + other + "\",");
        var id = UUID.fromString(idIn(place(body)));
        assertThat(jdbc.sql("SELECT account_id FROM orders WHERE id = ?").param(id).query(UUID.class).single())
                .isNotEqualTo(other);
    }

    @Test
    void sellsAndOtherMarketsWork() throws Exception {
        accounts.deposit(accountOf(browser), Asset.ETH, 100_000_000, UUID.randomUUID());
        var body = order(UUID.randomUUID(), "0.04651", "0.001").replace("BTC_USDT", "ETH_BTC").replace("BUY", "SELL");
        assertThat(place(body).statusCode()).isEqualTo(202);
        assertThat(browser.get(ORDERS).body()).contains("\"price\":\"0.04651\"", "\"quantity\":\"0.001\"", "\"side\":\"SELL\"");
    }

    @Test
    void listsAtMostAHundredOrders() throws Exception {
        var account = accountOf(browser);
        for (int i = 0; i < 101; i++) {
            orders.place(account, UUID.randomUUID(), Instrument.BTC_USDT, Side.BUY, 100_000_000, 10_000);
        }
        assertThat(browser.get(ORDERS).body().split("clientOrderId")).hasSize(101);
    }

    @ParameterizedTest
    @ValueSource(strings = {"clientOrderId", "instrument", "side", "price", "quantity"})
    void everyFieldIsRequired(String field) throws Exception {
        var valid = order(UUID.randomUUID(), "100", "0.1");
        assertThat(place(valid.replaceFirst("\"" + field + "\":\"[^\"]*\"", "\"" + field + "\":null")).statusCode())
                .isEqualTo(400);
        assertThat(place(valid.replace(field, "unknown")).statusCode()).isEqualTo(400);
        assertThat(browser.get(ORDERS).body()).isEqualTo("[]");
    }

    @Test
    void refusesARequestWithoutACsrfToken() throws Exception {
        var request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + ORDERS))
                .header("Content-Type", "application/json")
                .header("Cookie", "JSESSIONID=" + browser.cookie("JSESSIONID").getValue())
                .POST(BodyPublishers.ofString(order(UUID.randomUUID(), "100", "0.1"))).build();
        try (var client = HttpClient.newHttpClient()) {
            assertThat(client.send(request, BodyHandlers.ofString()).statusCode()).isEqualTo(403);
        }
        assertThat(browser.get(ORDERS).body()).isEqualTo("[]");
    }

    @Test
    void twoUsersCanPickTheSameClientOrderId() throws Exception {
        var body = order(UUID.randomUUID(), "100", "0.1");
        var other = loggedInWith(20_000).post(ORDERS, body, "application/json");
        var mine = place(body);
        assertThat(mine.statusCode()).isEqualTo(202);
        assertThat(idIn(mine)).isNotEqualTo(idIn(other));
        assertThat(browser.get(ORDERS).body()).contains(idIn(mine)).doesNotContain(idIn(other));
    }

    @Test
    void errorsDoNotRevealInternals() throws Exception {
        assertThat(place(order(UUID.randomUUID(), "1.5", "1")).body() + place(order(UUID.randomUUID(), "64000", "1")).body())
                .doesNotContainIgnoringCase("exception").doesNotContain("com.ayushacharjya", "SQL");
    }

    private UUID accountOf(Browser browser) throws Exception {
        return UUID.fromString(browser.get("/api/v1/auth/me").body().replaceAll(".*\"accountId\":\"([^\"]*)\".*", "$1"));
    }

    private HttpResponse<String> place(String body) throws Exception {
        return browser.post(ORDERS, body, "application/json");
    }

    private static String order(UUID clientOrderId, String price, String quantity) {
        return """
                {"clientOrderId":"%s","instrument":"BTC_USDT","side":"BUY","price":"%s","quantity":"%s"}"""
                .formatted(clientOrderId, price, quantity);
    }

    private static String idIn(HttpResponse<String> response) {
        return response.body().replaceAll("\\{\"id\":\"(.*)\"}", "$1");
    }

    private Browser loggedInWith(long usdt) throws Exception {
        var email = "trader-" + UUID.randomUUID() + "@example.com";
        var browser = new Browser(port);
        browser.register(email, PASSWORD);
        browser.login(email, PASSWORD);
        accounts.deposit(accountOf(browser), Asset.USDT, usdt * 100_000_000, UUID.randomUUID());
        return browser;
    }
}
