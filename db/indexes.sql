 
-- orders – most-used filters
CREATE INDEX idx_orders_customer_id     ON orders(customer_id);
CREATE INDEX idx_orders_zone_id         ON orders(zone_id);
CREATE INDEX idx_orders_status          ON orders(status);
CREATE INDEX idx_orders_status_zone     ON orders(status, zone_id);   -- compound for ?status=&zone_id=
CREATE INDEX idx_orders_created_at      ON orders(created_at DESC);
 
-- order_items
CREATE INDEX idx_order_items_order_id   ON order_items(order_id);
 
-- agents
CREATE INDEX idx_agents_zone_id         ON agents(zone_id);
CREATE INDEX idx_agents_availability    ON agents(availability_status);
CREATE INDEX idx_agents_zone_avail      ON agents(zone_id, availability_status); -- smart-assign query
 
-- assignments
CREATE INDEX idx_assignments_agent_id   ON assignments(agent_id);
CREATE INDEX idx_assignments_order_id   ON assignments(order_id);
 
-- feedback
CREATE INDEX idx_feedback_order_id      ON feedback(order_id);
CREATE INDEX idx_feedback_customer_id   ON feedback(customer_id);