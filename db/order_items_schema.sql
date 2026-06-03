CREATE TABLE order_items (
    item_id     UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id    UUID            NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
    item_name   VARCHAR(200)    NOT NULL,
    quantity    INT             NOT NULL CHECK (quantity > 0),
    unit_price  NUMERIC(10,2)   CHECK (unit_price >= 0)
);