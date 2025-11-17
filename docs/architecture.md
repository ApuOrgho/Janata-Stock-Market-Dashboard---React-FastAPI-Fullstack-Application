# Architecture Overview - Janata Wifi Stock Market Application

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND LAYER                        │
│  (React + Vite + MUI + Recharts + React Query)             │
├─────────────────────────────────────────────────────────────┤
│  - Dashboard Component (Main page)                          │
│  - Chart Components (Line, Bar, Pie)                        │
│  - Table Component (CRUD operations)                        │
│  - Custom Hooks (useStockData, useTradeCodes, etc.)        │
│  - API Service (Axios instance)                            │
│  - Data Utils (formatting, filtering, sorting)             │
└─────────────────────────────────────────────────────────────┘
                              ↓ (HTTP/JSON)
┌─────────────────────────────────────────────────────────────┐
│                       API LAYER                              │
│  (FastAPI + Uvicorn)                                        │
├─────────────────────────────────────────────────────────────┤
│  GET  /api/v1/data/               - List (with pagination) │
│  GET  /api/v1/data/{id}           - Get single record      │
│  POST /api/v1/data/               - Create record          │
│  PUT  /api/v1/data/{id}           - Update record          │
│  DELETE /api/v1/data/{id}         - Delete record          │
│  GET  /api/v1/data/trade-codes    - List unique codes     │
│  GET  /api/v1/data/chart-data     - Chart data            │
└─────────────────────────────────────────────────────────────┘
                              ↓ (SQL)
┌─────────────────────────────────────────────────────────────┐
│                    DATABASE LAYER                            │
│  (SQLAlchemy ORM + SQLite/PostgreSQL)                       │
├─────────────────────────────────────────────────────────────┤
│  Table: stock_data                                          │
│    - id (Primary Key)                                       │
│    - date (Index)                                           │
│    - trade_code (Index)                                     │
│    - open, high, low, close (Float)                        │
│    - volume (Integer)                                       │
│    - created_at, updated_at (Timestamps)                   │
└─────────────────────────────────────────────────────────────┘
```

## Data Flow

### Reading Data

```
User (Browser)
    ↓
React Component
    ↓
useStockData Hook
    ↓
Axios API Client
    ↓
FastAPI Endpoint (GET /data/)
    ↓
CRUD Layer
    ↓
SQLAlchemy ORM
    ↓
Database
    ↓ (Response)
SQLAlchemy Models
    ↓
Pydantic Schemas
    ↓
JSON Response
    ↓
React Query Cache
    ↓
UI Update
```

### Creating/Updating Data

```
User (Table Editor)
    ↓
Save Button
    ↓
useUpdateStockData Hook
    ↓
Axios POST/PUT Request
    ↓
FastAPI Endpoint
    ↓
Pydantic Validation
    ↓
CRUD Operation
    ↓
Database Update
    ↓ (on success)
Invalidate React Query Cache
    ↓
Automatic Refetch
    ↓
UI Update
```

## Component Hierarchy

```
App
├── QueryClientProvider
├── ThemeProvider
└── Dashboard
    ├── TradeCode Selector
    ├── CloseLineChart
    ├── CombinedVolumeCloseChart
    ├── VolumeDistributionPie
    └── StockDataTable
        ├── Search Box
        ├── Table (MUI)
        └── Pagination
```

## Backend Structure

```
backend/
├── main.py (FastAPI app initialization)
├── db.py (Database configuration)
├── models.py (SQLAlchemy models)
├── schemas.py (Pydantic schemas)
├── crud.py (Database operations)
├── seed_data.py (CSV import)
└── app/
    └── routers/
        └── data_router.py (API endpoints)
```

## Request/Response Example

### Create Record

**Request:**

```json
POST /api/v1/data/
Content-Type: application/json

{
  "date": "2024-01-01",
  "trade_code": "ABC",
  "open": 100.50,
  "high": 105.00,
  "low": 99.00,
  "close": 102.50,
  "volume": 150000
}
```

**Response:**

```json
HTTP/1.1 201 Created
Content-Type: application/json

{
  "id": 1001,
  "date": "2024-01-01",
  "trade_code": "ABC",
  "open": 100.50,
  "high": 105.00,
  "low": 99.00,
  "close": 102.50,
  "volume": 150000,
  "created_at": "2024-01-15T10:30:00",
  "updated_at": "2024-01-15T10:30:00"
}
```

## Performance Considerations

### Frontend

- **Code Splitting**: Routes can be lazy loaded
- **Memoization**: Heavy components use React.memo
- **Virtual Lists**: react-window for large tables
- **Query Caching**: React Query manages server state
- **Debouncing**: Search input debounced

### Backend

- **Pagination**: Default 50, max 100 records per request
- **Indexing**: Database indexes on frequently queried fields
- **Connection Pooling**: SQLAlchemy manages DB connections
- **Caching Ready**: Redis can be added
- **Async Ready**: FastAPI supports async operations

### Database

```sql
-- Indexes for common queries
CREATE INDEX idx_date ON stock_data(date);
CREATE INDEX idx_trade_code ON stock_data(trade_code);
CREATE INDEX idx_date_trade ON stock_data(date, trade_code);
```

## Scalability Strategy

### Vertical Scaling

- Increase server resources (CPU, RAM)
- Upgrade database tier

### Horizontal Scaling

- Multiple backend instances with load balancer
- Read replicas for database
- Cache layer (Redis)

```yaml
# Example with load balancer
nginx (load balancer)
├── backend-1 (port 8001)
├── backend-2 (port 8002)
└── backend-3 (port 8003)
```

## Security Architecture

```
┌─────────────┐
│  HTTPS      │ ← TLS/SSL encryption
└─────────────┘
      ↓
┌─────────────┐
│  CORS       │ ← Origin validation
└─────────────┘
      ↓
┌─────────────┐
│  Validation │ ← Pydantic schemas
└─────────────┘
      ↓
┌─────────────┐
│  ORM        │ ← SQL injection prevention
└─────────────┘
      ↓
┌─────────────┐
│  Database   │ ← Encrypted at rest
└─────────────┘
```

## Deployment Architecture

### Development

```
docker-compose (all services)
├── Frontend (Vite dev server)
├── Backend (uvicorn with reload)
├── PostgreSQL
└── pgAdmin (admin)
```

### Production

```
Load Balancer
├── Frontend (CDN + Static)
├── Backend Cluster (3+ replicas)
├── PostgreSQL (Primary + Replicas)
└── Redis Cache
```

## Technology Choices & Rationale

| Layer              | Technology     | Reason                              |
| ------------------ | -------------- | ----------------------------------- |
| Frontend Framework | React 18       | Industry standard, large ecosystem  |
| Build Tool         | Vite           | Fast builds, excellent DX           |
| UI Library         | MUI            | Professional, accessible components |
| Charts             | Recharts       | React-native, easy to use           |
| State Management   | React Query    | Server state management, caching    |
| API Client         | Axios          | Promise-based, interceptor support  |
| Backend Framework  | FastAPI        | Modern, fast, auto-docs, type hints |
| ORM                | SQLAlchemy     | Flexible, database agnostic         |
| Validation         | Pydantic       | Type hints, auto-validation         |
| Database           | PostgreSQL     | Production-ready, scalable          |
| Container          | Docker         | Consistent deployments              |
| Orchestration      | Docker Compose | Easy local development              |

## Error Handling Flow

```
API Request
    ↓
Request Validation (Pydantic)
    ↓ (Invalid)
├─→ Return 422 Unprocessable Entity
    ↓ (Valid)
Authorization Check
    ↓ (Unauthorized)
├─→ Return 401 Unauthorized
    ↓ (Authorized)
Database Operation
    ↓ (Error)
├─→ Log error
├─→ Return 500 Internal Server Error
    ↓ (Success)
Response Formatting
    ↓
Return 200/201 with data
    ↓
React Query handles response
    ↓ (Error)
├─→ Show error snackbar
    ↓ (Success)
├─→ Update cache
├─→ Trigger re-render
```

## Database Schema

```sql
CREATE TABLE stock_data (
    id SERIAL PRIMARY KEY,
    date DATE NOT NULL,
    trade_code VARCHAR(50) NOT NULL,
    high FLOAT NOT NULL,
    low FLOAT NOT NULL,
    open FLOAT NOT NULL,
    close FLOAT NOT NULL,
    volume INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),

    -- Indexes
    INDEX idx_date (date),
    INDEX idx_trade_code (trade_code),
    INDEX idx_date_trade (date, trade_code)
);
```

## CI/CD Pipeline

```
GitHub Push
    ↓
GitHub Actions Workflow
    ├── Run Tests
    │   ├── Backend tests (pytest)
    │   └── Frontend tests (vitest)
    │       ↓ (Failed)
    │       └── Notify and stop
    ├── Build Images
    │   ├── Backend Docker image
    │   └── Frontend Docker image
    ├── Push to Registry
    ├── Deploy to Production
    │   ├── Pull images
    │   ├── Run migrations
    │   └── Restart services
    └── Smoke Tests
```

## Monitoring & Observability

```
Application
    ↓
Logging
├── Application logs (stdout/stderr)
├── Database logs
└── HTTP access logs
    ↓
Metrics
├── Request latency
├── Error rates
└── Database connections
    ↓
Tracing
└── Distributed tracing (optional)
    ↓
Dashboard
└── Visualize metrics and logs
```
