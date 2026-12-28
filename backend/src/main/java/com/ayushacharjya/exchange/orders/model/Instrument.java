package com.ayushacharjya.exchange.orders.model;

import com.ayushacharjya.exchange.accounts.model.Asset;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

import java.math.BigInteger;

@Getter
@RequiredArgsConstructor
public enum Instrument {
    BTC_USDT(Asset.BTC, Asset.USDT, 100_000_000, 10_000),
    ETH_USDT(Asset.ETH, Asset.USDT, 10_000_000, 10_000),
    ETH_BTC(Asset.ETH, Asset.BTC, 1_000, 100_000);

    private static final BigInteger SCALE = BigInteger.valueOf(100_000_000);

    private final Asset base;
    private final Asset quote;
    private final long tickSize;
    private final long lotSize;

    /**
     * What this quantity costs at this price, in the quote asset.
     */
    public long notional(long price, long quantity) {
        return BigInteger.valueOf(price)
                .multiply(BigInteger.valueOf(quantity))
                .divide(SCALE)
                .longValueExact();
    }
}
