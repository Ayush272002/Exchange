package com.ayushacharjya.exchange.accounts.model;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "ledger_entries")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class LedgerEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private UUID accountId;

    @Enumerated(EnumType.STRING)
    private Asset asset;

    private long availableDelta;
    private long reservedDelta;

    @Enumerated(EnumType.STRING)
    private LedgerReason reason;

    private UUID referenceId;
    private Instant createdAt;

    public LedgerEntry(BalanceId balance, long availableDelta, long reservedDelta,
                       LedgerReason reason, UUID referenceId) {
        this.accountId = balance.accountId();
        this.asset = balance.asset();
        this.availableDelta = availableDelta;
        this.reservedDelta = reservedDelta;
        this.reason = reason;
        this.referenceId = referenceId;
        this.createdAt = Instant.now();
    }
}
