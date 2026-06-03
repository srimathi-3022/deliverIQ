-- ── Zones ───────────────────────────────────────────────────
INSERT INTO zones (zone_id, zone_name, avg_delivery_minutes) VALUES
    ('11111111-0000-0000-0000-000000000001', 'North Chennai',    35),
    ('11111111-0000-0000-0000-000000000002', 'South Chennai',    40),
    ('11111111-0000-0000-0000-000000000003', 'East Chennai',     30),
    ('11111111-0000-0000-0000-000000000004', 'West Chennai',     50),
    ('11111111-0000-0000-0000-000000000005', 'Central Chennai',  25);

-- ── Customers ────────────────────────────────────────────────
INSERT INTO customers (customer_id, name, email, phone, password_hash) VALUES
    ('22222222-0000-0000-0000-000000000001', 'Arun Kumar',    'arun@example.com',    '9876543210', '$2b$12$placeholder_hash_arun'),
    ('22222222-0000-0000-0000-000000000002', 'Priya Sharma',  'priya@example.com',   '9876543211', '$2b$12$placeholder_hash_priya'),
    ('22222222-0000-0000-0000-000000000003', 'Ravi Nair',     'ravi@example.com',    '9876543212', '$2b$12$placeholder_hash_ravi'),
    ('22222222-0000-0000-0000-000000000004', 'Meena Iyer',    'meena@example.com',   '9876543213', '$2b$12$placeholder_hash_meena'),
    ('22222222-0000-0000-0000-000000000005', 'Suresh Patel',  'suresh@example.com',  '9876543214', '$2b$12$placeholder_hash_suresh');

-- ── Agents ───────────────────────────────────────────────────
-- 2 agents per zone for smart-assign spread
INSERT INTO agents (agent_id, name, phone, zone_id, availability_status, password_hash) VALUES
    ('33333333-0000-0000-0000-000000000001', 'Karthik R',    '8888800001', '11111111-0000-0000-0000-000000000001', 'available', '$2b$12$placeholder_hash_agent1'),
    ('33333333-0000-0000-0000-000000000002', 'Vijay M',      '8888800002', '11111111-0000-0000-0000-000000000001', 'available', '$2b$12$placeholder_hash_agent2'),
    ('33333333-0000-0000-0000-000000000003', 'Deepa S',      '8888800003', '11111111-0000-0000-0000-000000000002', 'available', '$2b$12$placeholder_hash_agent3'),
    ('33333333-0000-0000-0000-000000000004', 'Anbu K',       '8888800004', '11111111-0000-0000-0000-000000000002', 'available', '$2b$12$placeholder_hash_agent4'),
    ('33333333-0000-0000-0000-000000000005', 'Lakshmi P',    '8888800005', '11111111-0000-0000-0000-000000000003', 'available', '$2b$12$placeholder_hash_agent5'),
    ('33333333-0000-0000-0000-000000000006', 'Murugan T',    '8888800006', '11111111-0000-0000-0000-000000000003', 'available', '$2b$12$placeholder_hash_agent6'),
    ('33333333-0000-0000-0000-000000000007', 'Selvi A',      '8888800007', '11111111-0000-0000-0000-000000000004', 'available', '$2b$12$placeholder_hash_agent7'),
    ('33333333-0000-0000-0000-000000000008', 'Bala C',       '8888800008', '11111111-0000-0000-0000-000000000004', 'available', '$2b$12$placeholder_hash_agent8'),
    ('33333333-0000-0000-0000-000000000009', 'Nithya G',     '8888800009', '11111111-0000-0000-0000-000000000005', 'available', '$2b$12$placeholder_hash_agent9'),
    ('33333333-0000-0000-0000-000000000010', 'Prakash V',    '8888800010', '11111111-0000-0000-0000-000000000005', 'available', '$2b$12$placeholder_hash_agent10');

-- ── Sample Orders ────────────────────────────────────────────
INSERT INTO orders (order_id, customer_id, zone_id, status, delivery_address, estimated_delivery_at) VALUES
    ('44444444-0000-0000-0000-000000000001',
     '22222222-0000-0000-0000-000000000001',
     '11111111-0000-0000-0000-000000000001',
     'delivered',
     '12, Anna Nagar, North Chennai - 600040',
     NOW() - INTERVAL '1 hour'),

    ('44444444-0000-0000-0000-000000000002',
     '22222222-0000-0000-0000-000000000002',
     '11111111-0000-0000-0000-000000000002',
     'in_transit',
     '45, Adyar, South Chennai - 600020',
     NOW() + INTERVAL '20 minutes'),

    ('44444444-0000-0000-0000-000000000003',
     '22222222-0000-0000-0000-000000000003',
     '11111111-0000-0000-0000-000000000003',
     'placed',
     '8, Mylapore, East Chennai - 600004',
     NOW() + INTERVAL '30 minutes'),

    ('44444444-0000-0000-0000-000000000004',
     '22222222-0000-0000-0000-000000000004',
     '11111111-0000-0000-0000-000000000001',
     'assigned',
     '3, Kolathur, North Chennai - 600099',
     NOW() + INTERVAL '35 minutes'),

    ('44444444-0000-0000-0000-000000000005',
     '22222222-0000-0000-0000-000000000005',
     '11111111-0000-0000-0000-000000000005',
     'picked_up',
     '22, T-Nagar, Central Chennai - 600017',
     NOW() + INTERVAL '15 minutes');

-- ── Order Items ──────────────────────────────────────────────
INSERT INTO order_items (order_id, item_name, quantity, unit_price) VALUES
    ('44444444-0000-0000-0000-000000000001', 'Chicken Biryani',   2, 180.00),
    ('44444444-0000-0000-0000-000000000001', 'Raita',             2,  30.00),
    ('44444444-0000-0000-0000-000000000002', 'Masala Dosa',       1,  80.00),
    ('44444444-0000-0000-0000-000000000002', 'Filter Coffee',     2,  40.00),
    ('44444444-0000-0000-0000-000000000003', 'Paneer Butter Masala', 1, 160.00),
    ('44444444-0000-0000-0000-000000000003', 'Butter Naan',       3,  35.00),
    ('44444444-0000-0000-0000-000000000004', 'Veg Fried Rice',    2, 120.00),
    ('44444444-0000-0000-0000-000000000005', 'Mutton Curry',      1, 220.00),
    ('44444444-0000-0000-0000-000000000005', 'Steam Rice',        2,  60.00);

-- ── Assignments ──────────────────────────────────────────────
INSERT INTO assignments (order_id, agent_id, assigned_at) VALUES
    ('44444444-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000001', NOW() - INTERVAL '2 hours'),
    ('44444444-0000-0000-0000-000000000002', '33333333-0000-0000-0000-000000000003', NOW() - INTERVAL '30 minutes'),
    ('44444444-0000-0000-0000-000000000004', '33333333-0000-0000-0000-000000000002', NOW() - INTERVAL '10 minutes'),
    ('44444444-0000-0000-0000-000000000005', '33333333-0000-0000-0000-000000000009', NOW() - INTERVAL '20 minutes');

-- Mark assigned agents as busy
UPDATE agents SET availability_status = 'busy'
WHERE agent_id IN (
    '33333333-0000-0000-0000-000000000002',
    '33333333-0000-0000-0000-000000000003',
    '33333333-0000-0000-0000-000000000009'
);

-- ── Sample Feedback ──────────────────────────────────────────
INSERT INTO feedback (order_id, customer_id, rating, comments, sentiment) VALUES
    ('44444444-0000-0000-0000-000000000001',
     '22222222-0000-0000-0000-000000000001',
     5,
     'Excellent delivery! Very fast and food was hot.',
     'positive');