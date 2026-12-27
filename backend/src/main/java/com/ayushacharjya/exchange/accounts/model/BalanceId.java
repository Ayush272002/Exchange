package com.ayushacharjya.exchange.accounts.model;

import jakarta.persistence.Embeddable;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;

import java.util.UUID;

@Embeddable
public record BalanceId (UUID accountId, @Enumerated(EnumType.STRING) Asset asset) {
}
