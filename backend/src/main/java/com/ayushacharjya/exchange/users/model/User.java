package com.ayushacharjya.exchange.users.model;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "users")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    private String email;
    private String passwordHash;
    private UUID accountId;
    private Instant createdAt;

    public User(String email, String passwordHash, UUID accountId) {
        this.email = email;
        this.passwordHash = passwordHash;
        this.accountId = accountId;
        this.createdAt = Instant.now();
    }
}
