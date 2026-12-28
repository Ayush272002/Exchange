package com.ayushacharjya.exchange.orders.model;

import com.ayushacharjya.exchange.accounts.model.Asset;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "orders")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    private UUID accountId;
    private UUID clientOrderId;

    @Enumerated(EnumType.STRING)
    private Instrument instrument;

    @Enumerated(EnumType.STRING)
    private Side side;

    private long price;
    private long quantity;

    @Enumerated(EnumType.STRING)
    private OrderStatus status;

    private Instant createdAt;

    public Order(UUID accountId, UUID clientOrderId, Instrument instrument,
                 Side side, long price, long quantity) {
        this.accountId = accountId;
        this.clientOrderId = clientOrderId;
        this.instrument = instrument;
        this.side = side;
        this.price = price;
        this.quantity = quantity;
        this.status = OrderStatus.PENDING;
        this.createdAt = Instant.now();
    }

    public Asset reservedAsset() {
        return side == Side.BUY ? instrument.getQuote() : instrument.getBase();
    }

    public long reservedAmount() {
        return side == Side.BUY ? instrument.notional(price, quantity) : quantity;
    }
}
