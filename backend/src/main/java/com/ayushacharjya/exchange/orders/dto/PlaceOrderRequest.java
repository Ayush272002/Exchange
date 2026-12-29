package com.ayushacharjya.exchange.orders.dto;

import com.ayushacharjya.exchange.orders.model.Instrument;
import com.ayushacharjya.exchange.orders.model.Side;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;
import java.util.UUID;

public record PlaceOrderRequest(
        @NotNull UUID clientOrderId,
        @NotNull Instrument instrument,
        @NotNull Side side,
        @NotNull @Positive @Max(9_999_999_999L) @Digits(integer = 10, fraction = 8) BigDecimal price,
        @NotNull @Positive @Max(9_999_999_999L) @Digits(integer = 10, fraction = 8) BigDecimal quantity) {
}
