package com.ayushacharjya.exchange.accounts.exception;

import com.ayushacharjya.exchange.accounts.model.Asset;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.UNPROCESSABLE_CONTENT)
public class InsufficientFundsException extends RuntimeException {

    public InsufficientFundsException(Asset asset) {
        super("Not enough available " + asset);
    }
}
