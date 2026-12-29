package com.ayushacharjya.exchange.orders.service;

import com.ayushacharjya.exchange.TestcontainersConfiguration;
import com.ayushacharjya.exchange.accounts.exception.InsufficientFundsException;
import com.ayushacharjya.exchange.accounts.model.Asset;
import com.ayushacharjya.exchange.accounts.model.BalanceId;
import com.ayushacharjya.exchange.accounts.model.LedgerEntry;
import com.ayushacharjya.exchange.accounts.model.LedgerReason;
import com.ayushacharjya.exchange.accounts.repository.BalanceRepository;
import com.ayushacharjya.exchange.accounts.repository.LedgerRepository;
import com.ayushacharjya.exchange.accounts.service.AccountService;
import com.ayushacharjya.exchange.orders.exception.InvalidOrderException;
import com.ayushacharjya.exchange.orders.model.Order;
import com.ayushacharjya.exchange.orders.model.OrderStatus;
import com.ayushacharjya.exchange.orders.model.Side;
import com.ayushacharjya.exchange.orders.repository.OrderRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.EnumSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DataIntegrityViolationException;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.stream.Collectors;

import static com.ayushacharjya.exchange.orders.model.Instrument.BTC_USDT;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@Import(TestcontainersConfiguration.class)
@SpringBootTest
class OrderServiceTests {

    static final long ONE = 100_000_000;
    static final long PRICE = 64_000 * ONE;
    static final long QUANTITY = ONE / 4;
    static final long COST = 16_000 * ONE;

    @Autowired OrderService service;
    @Autowired AccountService accounts;
    @Autowired BalanceRepository balances;
    @Autowired OrderRepository orders;
    @Autowired LedgerRepository ledger;

    UUID account;

    @BeforeEach
    void createAccount() {
        account = accounts.createAccount();
    }

    @Test
    void aBuyReservesItsCostInTheQuoteAsset() {
        deposit(Asset.USDT, 20_000 * ONE);
        var id = place(UUID.randomUUID(), Side.BUY);

        assertThat(orders.findById(id).orElseThrow().getStatus()).isEqualTo(OrderStatus.PENDING);
        assertBalance(Asset.USDT, 4_000 * ONE, COST);
    }

    @Test
    void aSellReservesItsQuantityOfTheBaseAsset() {
        deposit(Asset.BTC, ONE);
        place(UUID.randomUUID(), Side.SELL);
        assertBalance(Asset.BTC, ONE - QUANTITY, QUANTITY);
    }

    @Test
    void anOrderYouCannotAffordIsNotSaved() {
        deposit(Asset.USDT, COST - 1);
        var clientOrderId = UUID.randomUUID();

        assertThatThrownBy(() -> place(clientOrderId, Side.BUY)).isInstanceOf(InsufficientFundsException.class);
        assertThat(orders.findByAccountIdAndClientOrderId(account, clientOrderId)).isEmpty();
        assertBalance(Asset.USDT, COST - 1, 0);
    }

    @Test
    void sendingAnOrderAgainReturnsTheFirstOne() {
        deposit(Asset.USDT, 3 * COST);
        var clientOrderId = UUID.randomUUID();

        assertThat(place(clientOrderId, Side.BUY)).isEqualTo(place(clientOrderId, Side.BUY));
        assertBalance(Asset.USDT, 2 * COST, COST);
    }

    /** There is only enough money for one, so a repeat must not be mistaken for an order you can't afford. */
    @Test
    void theSameOrderSentManyTimesAtOnceIsPlacedOnce() throws Exception {
        deposit(Asset.USDT, COST);
        var clientOrderId = UUID.randomUUID();
        var start = new CountDownLatch(1);
        var ids = new HashSet<UUID>();

        try (var pool = Executors.newFixedThreadPool(8)) {
            var attempts = new ArrayList<Future<UUID>>();
            for (int i = 0; i < 8; i++) {
                attempts.add(pool.submit(() -> {
                    start.await();
                    return place(clientOrderId, Side.BUY);
                }));
            }
            start.countDown();
            for (var attempt : attempts) {
                ids.add(attempt.get());
            }
        }

        assertThat(ids).hasSize(1);
        assertBalance(Asset.USDT, 0, COST);
    }

    @ParameterizedTest
    @CsvSource({
            "0, 10000",
            "-100000000, 10000",
            "100000001, 10000",
            "100000000, 0",
            "100000000, -10000",
            "100000000, 10001",
    })
    void refusesPricesAndQuantitiesOffTheStep(long price, long quantity) {
        assertThatThrownBy(() -> service.place(account, UUID.randomUUID(), BTC_USDT, Side.BUY, price, quantity))
                .isInstanceOf(InvalidOrderException.class);
    }

    @ParameterizedTest
    @EnumSource
    void refusesAnOrderWhoseCostDoesNotFit(Side side) {
        assertThatThrownBy(() -> service.place(account, UUID.randomUUID(), BTC_USDT, side,
                1_000_000_000 * ONE, 1_000_000_000 * ONE))
                .isInstanceOf(InvalidOrderException.class);
    }

    @Test
    void anUnknownAccountIsNotMistakenForARepeat() {
        assertThatThrownBy(() -> service.place(UUID.randomUUID(), UUID.randomUUID(), BTC_USDT, Side.BUY, PRICE, QUANTITY))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    /** 200 buys and sells at once, each repeated, with money for only some of them. */
    @Test
    void manyOrdersAtOnceNeverOverspendAndTheLedgerAddsUp() throws Exception {
        deposit(Asset.USDT, 30 * COST);
        deposit(Asset.BTC, 20 * QUANTITY);
        var start = new CountDownLatch(1);
        var placed = new HashSet<UUID>();

        try (var pool = Executors.newFixedThreadPool(16)) {
            var attempts = new ArrayList<Future<UUID>>();
            for (int i = 0; i < 200; i++) {
                var clientOrderId = UUID.randomUUID();
                var side = i % 2 == 0 ? Side.BUY : Side.SELL;
                for (int copy = 0; copy < 2; copy++) {
                    attempts.add(pool.submit(() -> {
                        start.await();
                        try {
                            return place(clientOrderId, side);
                        } catch (InsufficientFundsException _) {
                            return null;
                        }
                    }));
                }
            }
            start.countDown();
            for (var attempt : attempts) {
                if (attempt.get() != null) placed.add(attempt.get());
            }
        }

        assertThat(placed).hasSize(50);
        assertBalance(Asset.USDT, 0, 30 * COST);
        assertBalance(Asset.BTC, 0, 20 * QUANTITY);

        // Every saved order has exactly one reservation, for exactly its own amount.
        var saved = orders.findAll().stream().filter(o -> o.getAccountId().equals(account)).toList();
        var reservations = ledger.findAll().stream()
                .filter(e -> e.getAccountId().equals(account) && e.getReason() == LedgerReason.RESERVE)
                .collect(Collectors.toMap(LedgerEntry::getReferenceId, LedgerEntry::getReservedDelta));
        assertThat(saved).extracting(Order::getId).containsExactlyInAnyOrderElementsOf(placed);
        assertThat(reservations).isEqualTo(saved.stream()
                .collect(Collectors.toMap(Order::getId, Order::reservedAmount)));
    }

    /** A repeat is recognised by its client order ID alone. */
    @Test
    void aRepeatWithDifferentDetailsKeepsTheFirstOrder() {
        deposit(Asset.USDT, 3 * COST);
        var clientOrderId = UUID.randomUUID();
        var first = place(clientOrderId, Side.BUY);

        assertThat(service.place(account, clientOrderId, BTC_USDT, Side.BUY, PRICE, 2 * QUANTITY)).isEqualTo(first);
        assertThat(orders.findById(first).orElseThrow().getQuantity()).isEqualTo(QUANTITY);
        assertBalance(Asset.USDT, 2 * COST, COST);
    }

    private UUID place(UUID clientOrderId, Side side) {
        return service.place(account, clientOrderId, BTC_USDT, side, PRICE, QUANTITY);
    }

    private void deposit(Asset asset, long amount) {
        accounts.deposit(account, asset, amount, UUID.randomUUID());
    }

    private void assertBalance(Asset asset, long available, long reserved) {
        var balance = balances.findById(new BalanceId(account, asset)).orElseThrow();
        assertThat(balance.getAvailable()).isEqualTo(available);
        assertThat(balance.getReserved()).isEqualTo(reserved);
    }
}
