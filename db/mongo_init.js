// ============================================================
//  DeliverIQ – MongoDB Initialisation
//  Team Delta
//  Run with: mongosh deliveriq < 03_mongo_init.js
//  Or paste into MongoDB Compass shell
// ============================================================

// ── Switch to / create the deliveriq database ────────────────
use("deliveriq");

// ── Drop collections if re-seeding ───────────────────────────
db.delivery_events.drop();

// ── Create collection with schema validation ─────────────────
db.createCollection("delivery_events", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["order_id", "event_type", "status", "timestamp"],
      properties: {
        order_id: {
          bsonType: "string",
          description: "UUID of the order (must match PostgreSQL orders.order_id)"
        },
        event_type: {
          enum: ["STATUS_UPDATE", "ASSIGNMENT", "DELIVERY_COMPLETE"],
          description: "Type of event"
        },
        status: {
          enum: [
            "placed", "assigned", "accepted",
            "picked_up", "in_transit", "delivered", "cancelled"
          ],
          description: "Delivery status at time of event"
        },
        note: {
          bsonType: "string",
          description: "Optional note from the agent"
        },
        location_hint: {
          bsonType: "string",
          description: "Optional location description (e.g. 'Near Anna Nagar signal')"
        },
        updated_by: {
          bsonType: "string",
          description: "agent_id (UUID) who triggered this event"
        },
        timestamp: {
          bsonType: "date",
          description: "When the event occurred"
        }
      }
    }
  },
  validationLevel: "moderate",    // warn but don't block on existing docs
  validationAction: "warn"
});

// ── Index: fast lookup by order_id ───────────────────────────
// (mentor instruction: index delivery_events.order_id)
db.delivery_events.createIndex(
  { order_id: 1, timestamp: 1 },
  { name: "idx_order_timeline" }
);

// ── Index: useful for analytics / peak-hours query ───────────
db.delivery_events.createIndex(
  { event_type: 1, timestamp: -1 },
  { name: "idx_event_type_time" }
);

// ── Seed: events for the 5 sample orders ─────────────────────

// Order 1 – fully delivered (rich history)
db.delivery_events.insertMany([
  {
    order_id:      "44444444-0000-0000-0000-000000000001",
    event_type:    "STATUS_UPDATE",
    status:        "placed",
    note:          "Order placed by customer.",
    location_hint: "",
    updated_by:    null,
    timestamp:     new Date(Date.now() - 3 * 60 * 60 * 1000)    // 3 hrs ago
  },
  {
    order_id:      "44444444-0000-0000-0000-000000000001",
    event_type:    "ASSIGNMENT",
    status:        "assigned",
    note:          "Agent Karthik R assigned.",
    location_hint: "North Chennai hub",
    updated_by:    "33333333-0000-0000-0000-000000000001",
    timestamp:     new Date(Date.now() - 2.5 * 60 * 60 * 1000)
  },
  {
    order_id:      "44444444-0000-0000-0000-000000000001",
    event_type:    "STATUS_UPDATE",
    status:        "accepted",
    note:          "Agent accepted the order.",
    location_hint: "Anna Nagar depot",
    updated_by:    "33333333-0000-0000-0000-000000000001",
    timestamp:     new Date(Date.now() - 2 * 60 * 60 * 1000)
  },
  {
    order_id:      "44444444-0000-0000-0000-000000000001",
    event_type:    "STATUS_UPDATE",
    status:        "picked_up",
    note:          "Food picked up from restaurant.",
    location_hint: "Biryani Palace, Anna Nagar",
    updated_by:    "33333333-0000-0000-0000-000000000001",
    timestamp:     new Date(Date.now() - 1.5 * 60 * 60 * 1000)
  },
  {
    order_id:      "44444444-0000-0000-0000-000000000001",
    event_type:    "STATUS_UPDATE",
    status:        "in_transit",
    note:          "On the way to delivery address.",
    location_hint: "Near Anna Nagar signal",
    updated_by:    "33333333-0000-0000-0000-000000000001",
    timestamp:     new Date(Date.now() - 1.1 * 60 * 60 * 1000)
  },
  {
    order_id:      "44444444-0000-0000-0000-000000000001",
    event_type:    "DELIVERY_COMPLETE",
    status:        "delivered",
    note:          "Delivered successfully. Customer was home.",
    location_hint: "12, Anna Nagar",
    updated_by:    "33333333-0000-0000-0000-000000000001",
    timestamp:     new Date(Date.now() - 1 * 60 * 60 * 1000)
  }
]);

// Order 2 – currently in transit
db.delivery_events.insertMany([
  {
    order_id:      "44444444-0000-0000-0000-000000000002",
    event_type:    "STATUS_UPDATE",
    status:        "placed",
    note:          "Order placed.",
    location_hint: "",
    updated_by:    null,
    timestamp:     new Date(Date.now() - 45 * 60 * 1000)
  },
  {
    order_id:      "44444444-0000-0000-0000-000000000002",
    event_type:    "ASSIGNMENT",
    status:        "assigned",
    note:          "Agent Deepa S assigned.",
    location_hint: "South Chennai hub",
    updated_by:    "33333333-0000-0000-0000-000000000003",
    timestamp:     new Date(Date.now() - 35 * 60 * 1000)
  },
  {
    order_id:      "44444444-0000-0000-0000-000000000002",
    event_type:    "STATUS_UPDATE",
    status:        "picked_up",
    note:          "Picked up from Adyar Ananda Bhavan.",
    location_hint: "Adyar Ananda Bhavan, South Chennai",
    updated_by:    "33333333-0000-0000-0000-000000000003",
    timestamp:     new Date(Date.now() - 20 * 60 * 1000)
  },
  {
    order_id:      "44444444-0000-0000-0000-000000000002",
    event_type:    "STATUS_UPDATE",
    status:        "in_transit",
    note:          "Heading towards Adyar.",
    location_hint: "Near Adyar Bridge",
    updated_by:    "33333333-0000-0000-0000-000000000003",
    timestamp:     new Date(Date.now() - 10 * 60 * 1000)
  }
]);

// Order 3 – just placed, no assignment yet
db.delivery_events.insertMany([
  {
    order_id:      "44444444-0000-0000-0000-000000000003",
    event_type:    "STATUS_UPDATE",
    status:        "placed",
    note:          "Order received.",
    location_hint: "",
    updated_by:    null,
    timestamp:     new Date(Date.now() - 5 * 60 * 1000)
  }
]);

// Order 4 – assigned
db.delivery_events.insertMany([
  {
    order_id:      "44444444-0000-0000-0000-000000000004",
    event_type:    "STATUS_UPDATE",
    status:        "placed",
    note:          "Order placed.",
    location_hint: "",
    updated_by:    null,
    timestamp:     new Date(Date.now() - 20 * 60 * 1000)
  },
  {
    order_id:      "44444444-0000-0000-0000-000000000004",
    event_type:    "ASSIGNMENT",
    status:        "assigned",
    note:          "Agent Vijay M assigned.",
    location_hint: "North Chennai hub",
    updated_by:    "33333333-0000-0000-0000-000000000002",
    timestamp:     new Date(Date.now() - 10 * 60 * 1000)
  }
]);

// Order 5 – picked up
db.delivery_events.insertMany([
  {
    order_id:      "44444444-0000-0000-0000-000000000005",
    event_type:    "STATUS_UPDATE",
    status:        "placed",
    note:          "Order placed.",
    location_hint: "",
    updated_by:    null,
    timestamp:     new Date(Date.now() - 30 * 60 * 1000)
  },
  {
    order_id:      "44444444-0000-0000-0000-000000000005",
    event_type:    "ASSIGNMENT",
    status:        "assigned",
    note:          "Agent Nithya G assigned.",
    location_hint: "Central Chennai hub",
    updated_by:    "33333333-0000-0000-0000-000000000009",
    timestamp:     new Date(Date.now() - 22 * 60 * 1000)
  },
  {
    order_id:      "44444444-0000-0000-0000-000000000005",
    event_type:    "STATUS_UPDATE",
    status:        "picked_up",
    note:          "Picked up. On the way.",
    location_hint: "T-Nagar restaurant",
    updated_by:    "33333333-0000-0000-0000-000000000009",
    timestamp:     new Date(Date.now() - 8 * 60 * 1000)
  }
]);

print("✅  MongoDB delivery_events collection created and seeded.");
print("    Documents inserted: " + db.delivery_events.countDocuments());
