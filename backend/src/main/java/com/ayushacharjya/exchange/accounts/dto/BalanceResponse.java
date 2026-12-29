package com.ayushacharjya.exchange.accounts.dto;

import com.ayushacharjya.exchange.accounts.model.Asset;
import com.ayushacharjya.exchange.accounts.model.Balance;
import com.ayushacharjya.exchange.common.FixedPoint;

public record BalanceResponse(Asset asset, String available, String reserved) {

    public static BalanceResponse from(Balance balance) {
        return new BalanceResponse(balance.getId().asset(), FixedPoint.toDecimal(balance.getAvailable()), FixedPoint.toDecimal(balance.getReserved()));
    }
}
