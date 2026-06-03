CREATE TABLE feedback (
    feedback_id     UUID                PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id        UUID                NOT NULL REFERENCES orders(order_id),
    customer_id     UUID                NOT NULL REFERENCES customers(customer_id),
    rating          SMALLINT            NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comments        TEXT,
    sentiment       feedback_sentiment  NOT NULL DEFAULT 'neutral',
    created_at      TIMESTAMPTZ         NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_one_feedback_per_order UNIQUE (order_id)
);
 