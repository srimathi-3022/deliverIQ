CREATE TYPE order_status AS ENUM (
    'placed',
    'assigned',
    'accepted',
    'picked_up',
    'in_transit',
    'delivered',
    'cancelled'
);
 
CREATE TYPE agent_availability AS ENUM (
    'available',
    'busy',
    'offline'
);
 
CREATE TYPE feedback_sentiment AS ENUM (
    'positive',
    'neutral',
    'negative'
);