package com.ayushacharjya.exchange.accounts.service;

import com.ayushacharjya.exchange.accounts.dto.BalanceResponse;
import com.ayushacharjya.exchange.accounts.exception.InsufficientFundsException;
import com.ayushacharjya.exchange.accounts.model.*;
import com.ayushacharjya.exchange.accounts.repository.AccountRepository;
import com.ayushacharjya.exchange.accounts.repository.BalanceRepository;
import com.ayushacharjya.exchange.accounts.repository.LedgerRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class AccountService {

    private final AccountRepository accounts;
    private final BalanceRepository balances;
    private final LedgerRepository ledger;

    @Transactional
    public UUID createAccount() {
        return accounts.save(new Account()).getId();
    }

    public List<BalanceResponse> balances(UUID accountId) {
        return balances.findByIdAccountIdOrderByIdAsset(accountId).stream()
                .map(BalanceResponse::from)
                .toList();
    }

    @Transactional
    public void deposit(UUID accountId, Asset asset, long amount, UUID depositId) {
        requirePositive(amount);
        balances.deposit(accountId, asset.name(), amount);
        ledger.save(new LedgerEntry(new BalanceId(accountId, asset),
                amount, 0, LedgerReason.DEPOSIT, depositId));
        log.debug("Deposited {} {} to account {} (deposit {})", amount, asset, accountId, depositId);
    }

    @Transactional
    public void reserve(UUID accountId, Asset asset, long amount, UUID orderId) {
        requirePositive(amount);
        BalanceId id = new BalanceId(accountId, asset);
        if (balances.reserve(id, amount) == 0) {
            throw new InsufficientFundsException(asset);
        }

        ledger.save(new LedgerEntry(id, -amount, amount, LedgerReason.RESERVE, orderId));
        log.debug("Reserved {} {} on account {} (order {})", amount, asset, accountId, orderId);
    }

    @Transactional
    public void release(UUID accountId, Asset asset, long amount, UUID orderId) {
        requirePositive(amount);
        BalanceId id = new BalanceId(accountId, asset);
        if (balances.release(id, amount) == 0) {
            throw new IllegalStateException("Released more " + asset + " than was reserved");
        }

        ledger.save(new LedgerEntry(id, amount, -amount, LedgerReason.RELEASE, orderId));
        log.debug("Released {} {} on account {} (order {})", amount, asset, accountId, orderId);
    }

    private static void requirePositive(long amount) {
        if (amount <= 0) {
            throw new IllegalArgumentException("Amount must be positive");
        }
    }
}
