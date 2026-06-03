CREATE TABLE assignments (
    assignment_id   UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id        UUID            NOT NULL REFERENCES orders(order_id),
    agent_id        UUID            NOT NULL REFERENCES agents(agent_id),
    assigned_at     TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    -- Only one active assignment per order at a time
    CONSTRAINT uq_one_active_assignment_per_order UNIQUE (order_id)
);