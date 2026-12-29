package com.ayushacharjya.exchange.orders.service;

import com.ayushacharjya.exchange.accounts.service.AccountService;
import com.ayushacharjya.exchange.orders.dto.OrderResponse;
import com.ayushacharjya.exchange.orders.exception.InvalidOrderException;
import com.ayushacharjya.exchange.orders.model.Instrument;
import com.ayushacharjya.exchange.orders.model.Order;
import com.ayushacharjya.exchange.orders.model.Side;
import com.ayushacharjya.exchange.orders.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orders;
    private final AccountService accountService;
    private final TransactionTemplate transaction;

    public UUID place(UUID accountId, UUID clientOrderId, Instrument instrument, Side side, long price, long quantity) {
        validate(instrument, price, quantity);
        Order order = new Order(accountId, clientOrderId, instrument, side, price, quantity);

        try {
            transaction.executeWithoutResult(_ -> {
                orders.saveAndFlush(order);
                accountService.reserve(accountId, order.reservedAsset(), order.reservedAmount(), order.getId());
            });
        } catch (DataIntegrityViolationException e) {
            Order existing = orders.findByAccountIdAndClientOrderId(accountId, clientOrderId)
                    .orElseThrow(() -> e);
            log.info("Order {} was sent again", existing.getId());
            return existing.getId();
        }

        log.info("Placed order {} on account {}", order.getId(), accountId);
        return order.getId();
    }

    public List<OrderResponse> recent(UUID accountId) {
        return orders.findTop100ByAccountIdOrderByCreatedAtDesc(accountId).stream()
                .map(OrderResponse::from)
                .toList();
    }

    private static void validate(Instrument instrument, long price, long quantity) {
        if (price <= 0 || price % instrument.getTickSize() != 0) {
            throw new InvalidOrderException("Price must be a positive multiple of the tick size");
        }
        if (quantity <= 0 || quantity % instrument.getLotSize() != 0) {
            throw new InvalidOrderException("Quantity must be a positive multiple of the lot size");
        }
        try {
            instrument.notional(price, quantity);
        } catch (ArithmeticException _) {
            throw new InvalidOrderException("Order is too large");
        }
    }
}
