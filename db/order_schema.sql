CREATE TABLE orders (
    order_id                UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id             UUID            NOT NULL REFERENCES customers(customer_id),
    zone_id                 UUID            NOT NULL REFERENCES zones(zone_id),
    status                  order_status    NOT NULL DEFAULT 'placed',
    delivery_address        TEXT            NOT NULL,
    estimated_delivery_at   TIMESTAMPTZ,               -- set on insert from zone ETA
    created_at              TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);