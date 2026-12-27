package com.ayushacharjya.exchange.users.dto;

import jakarta.validation.constraints.*;

public record RegisterRequest(
        @NotBlank @Email @Size(max = 254) String email,
        @NotNull @Size(min = 12, max = 72) @Pattern(regexp = "[ -~]*") String password) {

    /** Leaves out the password so it can't reach the logs. */
    @Override
    public String toString() {
        return "RegisterRequest[]";
    }
}
