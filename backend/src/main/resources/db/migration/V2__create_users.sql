CREATE TABLE users
(
    id            UUID PRIMARY KEY,
    email         VARCHAR(254) NOT NULL UNIQUE,
    password_hash VARCHAR(100) NOT NULL,
    account_id    UUID         NOT NULL UNIQUE REFERENCES accounts (id),
    created_at    TIMESTAMPTZ  NOT NULL
);