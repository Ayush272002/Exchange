package com.ayushacharjya.exchange.accounts.service;

import com.ayushacharjya.exchange.TestcontainersConfiguration;
import com.ayushacharjya.exchange.accounts.exception.InsufficientFundsException;
import com.ayushacharjya.exchange.accounts.model.Asset;
import com.ayushacharjya.exchange.accounts.model.BalanceId;
import com.ayushacharjya.exchange.accounts.model.LedgerEntry;
import com.ayushacharjya.exchange.accounts.repository.BalanceRepository;
import com.ayushacharjya.exchange.accounts.repository.LedgerRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;

import java.util.ArrayList;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@Import(TestcontainersConfiguration.class)
@SpringBootTest
class AccountServiceTests {

    @Autowired AccountService service;
    @Autowired BalanceRepository balances;
    @Autowired LedgerRepository ledger;

    UUID account;

    @BeforeEach
    void createAccount() {
        account = service.createAccount();
    }

    @Test
    void depositsAddUp() {
        service.deposit(account, Asset.USDT, 60, UUID.randomUUID());
        service.deposit(account, Asset.USDT, 40, UUID.randomUUID());
        assertBalance(100, 0);
    }

    @Test
    void reserveThenReleaseRestoresTheBalance() {
        var order = UUID.randomUUID();
        service.deposit(account, Asset.USDT, 100, UUID.randomUUID());
        service.reserve(account, Asset.USDT, 30, order);
        assertBalance(70, 30);
        service.release(account, Asset.USDT, 30, order);
        assertBalance(100, 0);
    }

    @Test
    void cannotReserveMoreThanAvailable() {
        service.deposit(account, Asset.USDT, 100, UUID.randomUUID());
        assertThatThrownBy(() -> service.reserve(account, Asset.USDT, 101, UUID.randomUUID()))
                .isInstanceOf(InsufficientFundsException.class);
        assertBalance(100, 0);
    }

    @Test
    void cannotReleaseMoreThanReserved() {
        service.deposit(account, Asset.USDT, 100, UUID.randomUUID());
        service.reserve(account, Asset.USDT, 10, UUID.randomUUID());
        assertThatThrownBy(() -> service.release(account, Asset.USDT, 11, UUID.randomUUID()))
                .isInstanceOf(IllegalStateException.class);
        assertBalance(90, 10);
    }

    @Test
    void rejectsAmountsThatAreNotPositive() {
        assertThatThrownBy(() -> service.deposit(account, Asset.USDT, 0, UUID.randomUUID()))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> service.reserve(account, Asset.USDT, -1, UUID.randomUUID()))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void concurrentReservationsNeverOverspend() throws Exception {
        service.deposit(account, Asset.USDT, 100, UUID.randomUUID());
        var start = new CountDownLatch(1);
        int reserved = 0;

        try (var pool = Executors.newFixedThreadPool(16)) {
            var attempts = new ArrayList<Future<Boolean>>();
            for (int i = 0; i < 200; i++) {
                attempts.add(pool.submit(() -> {
                    start.await();
                    try {
                        service.reserve(account, Asset.USDT, 1, UUID.randomUUID());
                        return true;
                    } catch (InsufficientFundsException e) {
                        return false;
                    }
                }));
            }
            start.countDown();
            for (var attempt : attempts) {
                if (attempt.get()) reserved++;
            }
        }

        assertThat(reserved).isEqualTo(100);
        assertBalance(0, 100);
    }

    private void assertBalance(long available, long reserved) {
        var balance = balances.findById(new BalanceId(account, Asset.USDT)).orElseThrow();
        assertThat(balance.getAvailable()).isEqualTo(available);
        assertThat(balance.getReserved()).isEqualTo(reserved);

        var entries = ledger.findAll().stream().filter(e -> e.getAccountId().equals(account)).toList();
        assertThat(entries.stream().mapToLong(LedgerEntry::getAvailableDelta).sum()).isEqualTo(available);
        assertThat(entries.stream().mapToLong(LedgerEntry::getReservedDelta).sum()).isEqualTo(reserved);
    }
}
