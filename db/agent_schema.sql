CREATE TABLE agents (
    agent_id            UUID                PRIMARY KEY DEFAULT gen_random_uuid(),
    name                VARCHAR(150)        NOT NULL,
    phone               VARCHAR(20)         NOT NULL UNIQUE,
    zone_id             UUID                NOT NULL REFERENCES zones(zone_id),
    availability_status agent_availability  NOT NULL DEFAULT 'available',
    password_hash       TEXT                NOT NULL,   -- bcrypt hash
    created_at          TIMESTAMPTZ         NOT NULL DEFAULT NOW()
);