# MongoDB Setup Instructions

## Step 1: Update .env with MongoDB Credentials

Edit the `.env` file and replace `PASSWORD_HERE` with your actual MongoDB password:

```env
MONGODB_URL=mongodb+srv://loolaneshailesh:YOUR_PASSWORD_HERE@cluster0.kj1dfgj.mongodb.net/?appName=Cluster0
```

Your MongoDB connection string should look like:
```
mongodb+srv://loolaneshailesh:PASSWORD@cluster0.kj1dfgj.mongodb.net/?appName=Cluster0
```

## Step 2: Verify MongoDB Connection

The application will automatically connect to MongoDB on startup and create the `delivery_events` collection.

## Features Using MongoDB

✅ **Delivery Events Timeline** - Rich event documents stored in MongoDB
- Order placed events
- Assignment events  
- Status update events
- All events timestamped and linked to agent IDs

✅ **Real-Time WebSocket Updates** - Events pushed to connected customers

✅ **Event History** - Complete append-only timeline never overwrites data

## MongoDB Collection Schema

**Collection: `delivery_events`**
```json
{
  "order_id": 1,
  "event_type": "PLACED|ASSIGNMENT|STATUS_UPDATE|DELIVERY_COMPLETE",
  "status": "placed|picked_up|in_transit|delivered",
  "note": "Event description",
  "location_hint": "Zone name",
  "timestamp": "ISO timestamp",
  "updated_by": "agent_id or null"
}
```

## Testing MongoDB Connection

After updating `.env`, restart the backend:

```bash
cd backend
python -m uvicorn main:app --reload --port 8000
```

You should see in logs:
```
[OK] MongoDB connected successfully
```

## Troubleshooting

**Connection Failed?**
- Verify password is correct
- Check MongoDB Atlas IP whitelist includes your IP
- Ensure cluster is active and not paused

**Events not appearing?**
- Check MongoDB Atlas console to verify documents
- Verify collection name is `delivery_events`
- Check backend logs for errors

## MongoDB Atlas Dashboard

Monitor your data at:
https://cloud.mongodb.com/

Login with:
- Email: loolaneshailesh@gmail.com
- Cluster: Cluster0
- Database: deliveryiq
