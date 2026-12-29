package com.ayushacharjya.exchange.orders.dto;

import com.ayushacharjya.exchange.common.FixedPoint;
import com.ayushacharjya.exchange.orders.model.Instrument;
import com.ayushacharjya.exchange.orders.model.Order;
import com.ayushacharjya.exchange.orders.model.OrderStatus;
import com.ayushacharjya.exchange.orders.model.Side;

import java.time.Instant;
import java.util.UUID;

public record OrderResponse(UUID id, UUID clientOrderId, Instrument instrument, Side side,
                            String price, String quantity, OrderStatus status, Instant createdAt) {

    public static OrderResponse from(Order order) {
        return new OrderResponse(order.getId(), order.getClientOrderId(), order.getInstrument(), order.getSide(),
                FixedPoint.toDecimal(order.getPrice()), FixedPoint.toDecimal(order.getQuantity()),
                order.getStatus(), order.getCreatedAt());
    }
}
