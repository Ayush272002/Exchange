package com.ayushacharjya.exchange.accounts.exception;

import com.ayushacharjya.exchange.accounts.model.Asset;

public class InsufficientFundsException extends RuntimeException {

    public InsufficientFundsException(Asset asset) {
        super("Not enough available " + asset);
    }
}
