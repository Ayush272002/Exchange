package com.ayushacharjya.exchange.accounts.controller;

import com.ayushacharjya.exchange.Browser;
import com.ayushacharjya.exchange.TestcontainersConfiguration;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Import;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@Import(TestcontainersConfiguration.class)
@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class BalanceControllerTests {

    static final String BALANCES = "/api/v1/balances";
    static final String TEST_FUNDS = """
            [{"asset":"BTC","available":"1","reserved":"0"},\
            {"asset":"ETH","available":"20","reserved":"0"},\
            {"asset":"USDT","available":"100000","reserved":"0"}]""";

    @LocalServerPort int port;

    @Test
    void newUsersStartWithTestFunds() throws Exception {
        var response = newTrader().get(BALANCES);
        assertThat(response.statusCode()).isEqualTo(200);
        assertThat(response.body()).isEqualTo(TEST_FUNDS);
    }

    @Test
    void anOrderMovesMoneyToReservedForThatUserOnly() throws Exception {
        var one = newTrader();
        var two = newTrader();
        var order = """
                {"clientOrderId":"%s","instrument":"BTC_USDT","side":"BUY","price":"64201","quantity":"0.2501"}"""
                .formatted(UUID.randomUUID());
        assertThat(one.post("/api/v1/orders", order, "application/json").statusCode()).isEqualTo(202);

        assertThat(one.get(BALANCES).body())
                .contains("{\"asset\":\"USDT\",\"available\":\"83943.3299\",\"reserved\":\"16056.6701\"}");
        assertThat(two.get(BALANCES).body()).isEqualTo(TEST_FUNDS);
    }

    @Test
    void needsALogin() throws Exception {
        assertThat(new Browser(port).get(BALANCES).statusCode()).isEqualTo(401);
    }

    private Browser newTrader() throws Exception {
        var email = "trader-" + UUID.randomUUID() + "@example.com";
        var browser = new Browser(port);
        browser.register(email, "correct horse battery");
        browser.login(email, "correct horse battery");
        return browser;
    }
}
