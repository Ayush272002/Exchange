package com.ayushacharjya.exchange.orders.repository;

import com.ayushacharjya.exchange.TestcontainersConfiguration;
import com.ayushacharjya.exchange.accounts.service.AccountService;
import com.ayushacharjya.exchange.orders.model.Instrument;
import com.ayushacharjya.exchange.orders.model.Order;
import com.ayushacharjya.exchange.orders.model.OrderStatus;
import com.ayushacharjya.exchange.orders.model.Side;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DataIntegrityViolationException;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@Import(TestcontainersConfiguration.class)
@SpringBootTest
class OrderRepositoryTests {

    @Autowired AccountService accounts;
    @Autowired OrderRepository orders;

    UUID account;

    @BeforeEach
    void createAccount() {
        account = accounts.createAccount();
    }

    @Test
    void savesAnOrderAsPending() {
        var clientOrderId = UUID.randomUUID();
        var id = orders.save(order(account, clientOrderId, 5)).getId();

        var saved = orders.findByAccountIdAndClientOrderId(account, clientOrderId).orElseThrow();
        assertThat(saved.getId()).isEqualTo(id);
        assertThat(saved.getStatus()).isEqualTo(OrderStatus.PENDING);
        assertThat(saved.getInstrument()).isEqualTo(Instrument.ETH_BTC);
        assertThat(saved.getSide()).isEqualTo(Side.SELL);
        assertThat(saved.getQuantity()).isEqualTo(5);
    }

    @Test
    void anAccountCanUseAClientOrderIdOnce() {
        var clientOrderId = UUID.randomUUID();
        orders.save(order(account, clientOrderId, 5));
        assertThatThrownBy(() -> orders.save(order(account, clientOrderId, 5)))
                .isInstanceOf(DataIntegrityViolationException.class);

        // Someone else picking the same one is fine.
        orders.save(order(accounts.createAccount(), clientOrderId, 5));
    }

    @Test
    void theDatabaseRefusesAnEmptyOrder() {
        assertThatThrownBy(() -> orders.save(order(account, UUID.randomUUID(), 0)))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    private static Order order(UUID account, UUID clientOrderId, long quantity) {
        return new Order(account, clientOrderId, Instrument.ETH_BTC, Side.SELL, 1_000, quantity);
    }
}
