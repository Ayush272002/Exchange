package com.ayushacharjya.exchange.common;

import java.math.BigDecimal;

public final class FixedPoint {

    private static final int DECIMALS = 8;

    private FixedPoint() {}

    public static long toScaled(BigDecimal value) {
        return value.movePointRight(DECIMALS).longValueExact();
    }

    public static String toDecimal(long scaled) {
        return BigDecimal.valueOf(scaled, DECIMALS).stripTrailingZeros().toPlainString();
    }
}
