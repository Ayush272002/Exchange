package com.ayushacharjya.exchange.accounts.repository;

import com.ayushacharjya.exchange.accounts.model.Account;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface AccountRepository extends JpaRepository<Account, UUID> {
}
