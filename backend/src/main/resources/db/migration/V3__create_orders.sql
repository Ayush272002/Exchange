CREATE TABLE orders
(
    id              UUID PRIMARY KEY,
    account_id      UUID        NOT NULL REFERENCES accounts (id),
    client_order_id UUID        NOT NULL,
    instrument      VARCHAR(16) NOT NULL,
    side            VARCHAR(4)  NOT NULL,
    price           BIGINT      NOT NULL CHECK (price > 0),
    quantity        BIGINT      NOT NULL CHECK (quantity > 0),
    status          VARCHAR(16) NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL,
    UNIQUE (account_id, client_order_id)
);