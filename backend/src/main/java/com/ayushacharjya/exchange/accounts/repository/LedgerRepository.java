package com.ayushacharjya.exchange.accounts.repository;

import com.ayushacharjya.exchange.accounts.model.LedgerEntry;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LedgerRepository extends JpaRepository<LedgerEntry, Long> {
}
