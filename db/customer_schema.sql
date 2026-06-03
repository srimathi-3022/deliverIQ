CREATE TABLE customers (
    customer_id     UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(150)    NOT NULL,
    email           VARCHAR(255)    NOT NULL UNIQUE,
    phone           VARCHAR(20),
    password_hash   TEXT            NOT NULL,           -- bcrypt hash
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);