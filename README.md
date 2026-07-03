# DeliverIQ - Order and Last-Mile Delivery Management System

A complete order and delivery management platform built with FastAPI, React, PostgreSQL, and MongoDB.

## Features

✅ **Real-Time Order Tracking** - Live WebSocket updates  
✅ **Smart Agent Auto-Assignment** - Intelligent delivery agent allocation  
✅ **Delivery ETA Estimation** - Zone-based delivery time prediction  
✅ **Rich Event Timeline** - MongoDB-backed delivery timeline  
✅ **Feedback & Sentiment Analysis** - AI-powered feedback classification  
✅ **Advanced Analytics** - Zone heatmaps, agent leaderboards, peak hours  
✅ **Customer Re-Order Portal** - Quick reorder functionality  
✅ **Agent Availability Management** - Real-time agent status tracking  

## Tech Stack

**Backend:**
- FastAPI (Python web framework)
- SQLAlchemy ORM (PostgreSQL)
- Motor (MongoDB async driver)
- WebSockets (Real-time updates)

**Frontend:**
- React 18
- Tailwind CSS
- Axios (HTTP client)
- React Hot Toast (Notifications)

**Databases:**
- PostgreSQL (Transactional data)
- MongoDB (Event timelines)

## Quick Start

### Prerequisites

- Python 3.9+
- Node.js 16+
- PostgreSQL installed and running
- MongoDB Atlas account

### Installation

#### Windows
```bash
setup.bat
```

#### Linux/Mac
```bash
bash setup.sh
```

### Manual Setup

1. **Backend Setup:**
```bash
cd backend
pip install -r requirements.txt
```

2. **Frontend Setup:**
```bash
cd frontend
npm install
```

3. **Database Setup:**
```bash
psql -U postgres -c "CREATE DATABASE deliveryiq;"
python -c "from backend.database import engine, Base; from backend import models; Base.metadata.create_all(bind=engine)"
```

## Running the Application

### Start Backend (Terminal 1)
```bash
cd backend
python -m uvicorn main:app --reload --port 8000
```

### Start Frontend (Terminal 2)
```bash
cd frontend
npm run dev
```

### Access the Application
Open your browser and go to: **http://localhost:3000**

## API Documentation

Once the backend is running, visit: **http://localhost:8000/docs**

## Database Models

### PostgreSQL Tables

- **customers** - Customer information
- **orders** - Order details with estimated delivery time
- **order_items** - Individual items in orders
- **agents** - Delivery agents with availability status
- **zones** - Delivery zones with average delivery time
- **assignments** - Order-to-agent assignments
- **feedback** - Customer feedback with sentiment analysis

### MongoDB Collection

- **delivery_events** - Rich event documents tracking order status changes

## API Endpoints

### Orders
- `POST /orders` - Create new order
- `GET /orders/{id}` - Get order with timeline
- `GET /orders/status/{zone_id}` - Get orders by zone and status
- `GET /orders/{id}/suggest-agent` - Get recommended agent
- `POST /orders/{id}/assign` - Assign delivery agent
- `PATCH /orders/{id}/status` - Update order status

### Agents
- `GET /agents` - List all agents
- `POST /agents` - Register new agent
- `GET /agents/{id}/orders` - Get agent's orders
- `PATCH /agents/{id}/availability` - Update agent availability

### Feedback
- `POST /feedback` - Submit order feedback
- `GET /orders/{id}/feedback` - Get order feedback

### Analytics
- `GET /analytics/summary` - Order statistics
- `GET /analytics/zone-heatmap` - Delivery metrics by zone
- `GET /analytics/agent-leaderboard` - Top agents ranking
- `GET /analytics/peak-hours` - Hourly order volume

### WebSocket
- `WS /ws/orders/{id}` - Real-time order status updates

## Project Structure

```
deliveryiq/
├── backend/
│   ├── main.py           # FastAPI application
│   ├── models.py         # SQLAlchemy models
│   ├── schemas.py        # Pydantic schemas
│   ├── database.py       # Database configuration
│   ├── config.py         # Settings
│   ├── utils.py          # Utility functions
│   └── requirements.txt   # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── App.jsx       # Main component
│   │   ├── pages/        # Page components
│   │   ├── services/     # API service
│   │   ├── index.css     # Tailwind CSS
│   │   └── main.jsx      # Entry point
│   ├── vite.config.js    # Vite configuration
│   ├── tailwind.config.js
│   └── package.json
├── setup.sh              # Linux/Mac setup script
├── setup.bat             # Windows setup script
├── .env                  # Environment variables
└── README.md
```

## Environment Variables

Create a `.env` file in the root directory:

```env
DATABASE_URL=postgresql://postgres:Prabha13$#@localhost:5432/deliveryiq
MONGODB_URL=mongodb+srv://loolaneshailesh:<password>@cluster0.kj1dfgj.mongodb.net/?appName=Cluster0
SECRET_KEY=your-secret-key
```

## Screenshots & Features

### Order Placement
- Customer form with item selection
- Real-time validation
- Loading states and error handling

### Order Tracker
- Live WebSocket updates
- Delivery timeline
- ETA countdown
- Feedback submission

### Operations Dashboard
- Zone-based order management
- Smart agent auto-assignment
- Availability status display

### Agent Dashboard
- Assigned orders view
- Status update actions
- Availability toggle

### Analytics Dashboard
- Order statistics
- Zone heatmap
- Agent leaderboard
- Peak hours chart

### Customer Portal
- Order history
- One-click re-order
- Order tracking

## Development

### Add New Features

1. **Backend**: Add model in `models.py`, schema in `schemas.py`, route in `main.py`
2. **Frontend**: Create component in `src/pages/` or `src/components/`, update `App.jsx`

### Run Tests

```bash
cd backend
pytest
```

## Deployment

### Backend (Heroku/Railway)
```bash
pip freeze > requirements.txt
gunicorn main:app
```

### Frontend (Vercel/Netlify)
```bash
npm run build
```

## Troubleshooting

**PostgreSQL connection error:**
- Ensure PostgreSQL is running
- Check credentials in `.env`
- Database must exist

**MongoDB connection error:**
- Verify connection string
- Check MongoDB Atlas network access
- Ensure IP is whitelisted

**Frontend API errors:**
- Ensure backend is running on port 8000
- Check CORS configuration
- Verify `.env` settings

## Performance Optimizations

- Database indexing on frequently queried columns
- MongoDB TTL indexes for event cleanup
- Frontend code splitting with Vite
- API response caching with HTTP headers
- WebSocket connection pooling

## Security Measures

- JWT authentication ready
- Password hashing support (bcrypt)
- SQL injection prevention (SQLAlchemy)
- CORS configuration
- Input validation (Pydantic)
- Environment variable secrets

## Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## License

MIT License

## Support

For issues or questions, please create an issue in the repository.

---

**Built by Team Delta** 🚀
