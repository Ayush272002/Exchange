package com.ayushacharjya.exchange.orders.model;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class InstrumentTests {

    static final long ONE = 100_000_000;

    @Test
    void multipliesPriceByQuantity() {
        // 0.25 BTC at 64,200 USDT. The product before scaling doesn't fit in a long.
        assertThat(Instrument.BTC_USDT.notional(64_200 * ONE, ONE / 4)).isEqualTo(16_050 * ONE);
    }

    @ParameterizedTest
    @EnumSource
    void theSmallestOrderCostsAWholeNumber(Instrument instrument) {
        assertThat(instrument.getTickSize() * instrument.getLotSize() % ONE).isZero();
        assertThat(instrument.notional(instrument.getTickSize(), instrument.getLotSize())).isPositive();
    }

    @Test
    void refusesACostThatDoesNotFit() {
        assertThatThrownBy(() -> Instrument.BTC_USDT.notional(Long.MAX_VALUE, Long.MAX_VALUE))
                .isInstanceOf(ArithmeticException.class);
    }
}
