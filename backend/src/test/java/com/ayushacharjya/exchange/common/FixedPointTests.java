package com.ayushacharjya.exchange.common;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class FixedPointTests {

    @ParameterizedTest
    @CsvSource({
            "0, 0",
            "0.00000001, 1",
            "0.25, 25000000",
            "64000, 6400000000000",
            "9999999999.99999999, 999999999999999999",
    })
    void convertsBothWays(String decimal, long scaled) {
        assertThat(FixedPoint.toScaled(new BigDecimal(decimal))).isEqualTo(scaled);
        assertThat(FixedPoint.toDecimal(scaled)).isEqualTo(decimal);
    }

    @Test
    void neverRounds() {
        assertThatThrownBy(() -> FixedPoint.toScaled(new BigDecimal("0.000000001")))
                .isInstanceOf(ArithmeticException.class);
    }
}
