CREATE TABLE accounts
(
    id         UUID PRIMARY KEY,
    created_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE balances
(
    account_id UUID        NOT NULL REFERENCES accounts (id),
    asset      VARCHAR(16) NOT NULL,
    available  BIGINT      NOT NULL CHECK (available >= 0),
    reserved   BIGINT      NOT NULL CHECK (reserved >= 0),
    PRIMARY KEY (account_id, asset)
);

CREATE TABLE ledger_entries
(
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    account_id      UUID        NOT NULL,
    asset           VARCHAR(16) NOT NULL,
    available_delta BIGINT      NOT NULL,
    reserved_delta  BIGINT      NOT NULL,
    reason          VARCHAR(32) NOT NULL,
    reference_id    UUID        NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL,
    FOREIGN KEY (account_id, asset) REFERENCES balances (account_id, asset)
);

CREATE INDEX ledger_entries_by_balance ON ledger_entries (account_id, asset, id);