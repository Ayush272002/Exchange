package com.ayushacharjya.exchange.users.dto;

import java.util.UUID;

public record UserResponse(UUID id, String email, UUID accountId) {
}
