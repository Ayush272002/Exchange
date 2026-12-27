package com.ayushacharjya.exchange.users.service;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

public record AuthenticatedUser(UUID id, String email, String passwordHash, UUID accountId) implements UserDetails {

    @Override
    public String getUsername() {
        return email;
    }

    @Override
    public String getPassword() {
        return passwordHash;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of();
    }

    /** Leaves out the password hash so it can't reach the logs. */
    @Override
    public String toString() {
        return "AuthenticatedUser[id=" + id + "]";
    }
}
