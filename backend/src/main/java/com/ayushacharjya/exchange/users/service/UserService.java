package com.ayushacharjya.exchange.users.service;

import com.ayushacharjya.exchange.accounts.model.Asset;
import com.ayushacharjya.exchange.accounts.service.AccountService;
import com.ayushacharjya.exchange.users.dto.UserResponse;
import com.ayushacharjya.exchange.users.exception.EmailTakenException;
import com.ayushacharjya.exchange.users.model.User;
import com.ayushacharjya.exchange.users.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.jspecify.annotations.NonNull;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserService implements UserDetailsService {

    private static final long ONE = 100_000_000;

    private final UserRepository users;
    private final AccountService accountService;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public UserResponse register(String email, String password) {
        UUID accountId = accountService.createAccount();
        User user = new User(normalise(email), passwordEncoder.encode(password), accountId);
        try {
            users.saveAndFlush(user);
        } catch (DataIntegrityViolationException _) {
            log.info("Registration rejected: email already registered");
            throw new EmailTakenException();
        }

        depositTestFunds(accountId);
        log.info("Registered user {} with account {}", user.getId(), accountId);
        return new UserResponse(user.getId(), user.getEmail(), user.getAccountId());
    }

    @Override
    @Transactional(readOnly = true)
    public AuthenticatedUser loadUserByUsername(@NonNull String email) {
        return users.findByEmail(normalise(email))
                .map(u -> new AuthenticatedUser(
                        u.getId(), u.getEmail(), u.getPasswordHash(), u.getAccountId()))
                .orElseThrow(() -> new UsernameNotFoundException("Unknown user"));
    }

    /** Play money, so new users have something to trade with. */
    private void depositTestFunds(UUID accountId) {
        accountService.deposit(accountId, Asset.USDT, 100_000 * ONE, UUID.randomUUID());
        accountService.deposit(accountId, Asset.BTC, ONE, UUID.randomUUID());
        accountService.deposit(accountId, Asset.ETH, 20 * ONE, UUID.randomUUID());
    }

    private static String normalise(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
