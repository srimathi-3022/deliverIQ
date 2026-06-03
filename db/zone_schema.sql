CREATE TABLE zones (
    zone_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    zone_name VARCHAR(100) NOT NULL UNIQUE,
    avg_delivery_minutes INT NOT NULL DEFAULT 45 CHECK (avg_delivery_minutes > 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);