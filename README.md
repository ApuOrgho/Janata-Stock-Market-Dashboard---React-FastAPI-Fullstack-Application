# Janata Stock Market Dashboard - React + FastAPI Fullstack Application

A production-grade full-stack application for displaying and managing stock market data with real-time visualization and CRUD operations.

## 🔌 Default Endpoints

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8000`
- Swagger Docs: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

> Both services are exposed automatically when you run `docker compose up --build`.

## 📋 Features

### Frontend (React + Vite)

- ✅ **Interactive Dashboard** - Real-time stock data visualization
- ✅ **Responsive Table** - Inline editing with CRUD operations
- ✅ **Charts & Analytics**:
  - Line chart for closing price trends
  - Combined bar + line chart for volume and price
  - Pie chart for volume distribution analysis
- ✅ **Advanced Search & Filter** - Filter by trade code and date range
- ✅ **Pagination** - Optimized data loading with configurable page sizes
- ✅ **React Query** - Client-side caching and data synchronization
- ✅ **MUI Components** - Professional UI with Material Design
- ✅ **Performance Optimized** - Memoization and virtualization ready

### Backend (Python FastAPI)

- ✅ **RESTful API** - Complete CRUD endpoints with pagination
- ✅ **Database ORM** - SQLAlchemy for type-safe database operations
- ✅ **Data Validation** - Pydantic schemas for request/response validation
- ✅ **Error Handling** - Comprehensive error responses
- ✅ **CORS Support** - Ready for cross-origin requests
- ✅ **Database Support** - SQLite for development, PostgreSQL for production
- ✅ **Data Seeding** - CSV import utility for bulk data loading

### Deployment

- ✅ **Docker** - Multi-stage builds for optimized images
- ✅ **Docker Compose** - Complete stack orchestration
- ✅ **PostgreSQL** - Production-ready database
- ✅ **Health Checks** - Built-in service monitoring

## 🛠 Technology Stack

### Frontend

- React 18.2
- Vite (build tool)
- Material-UI (MUI) for components
- Recharts for data visualization
- Axios for API calls
- React Query for state management
- React Window for virtualization

### Backend

- FastAPI (modern Python web framework)
- SQLAlchemy (ORM)
- Pydantic (data validation)
- SQLite/PostgreSQL
- Uvicorn (ASGI server)

### DevOps

- Docker & Docker Compose
- Multi-stage builds
- Health checks

## 🚀 Quick Start

### Option 1 – Docker (recommended)

```bash
docker compose up --build

# Frontend  → http://localhost:3000
# Backend   → http://localhost:8000
```

### Option 2 – Local shells

```bash
# Backend
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000

# Frontend
cd frontend
npm install
npm run dev -- --host --port 3000
```

Seed the database with `python seed_data.py ../data/stock_data.csv` (or the Docker equivalent) to ensure the “Top 20 Trade Codes” charts have enough variety.

## 📁 Project Structure

```
janata-wifi-fullstack/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── StockDataTable.jsx
│   │   │   ├── CloseLineChart.jsx
│   │   │   ├── CombinedVolumeCloseChart.jsx
│   │   │   └── VolumeDistributionPie.jsx
│   │   ├── pages/
│   │   │   └── Dashboard.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── hooks/
│   │   │   └── useStockData.js
│   │   ├── utils/
│   │   │   └── dataUtils.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── Dockerfile
│
├── backend/
│   ├── app/
│   │   ├── routers/
│   │   │   ├── __init__.py
│   │   │   └── data_router.py
│   │   ├── __init__.py
│   │   ├── db.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   └── crud.py
│   ├── main.py
│   ├── seed_data.py
│   ├── requirements.txt
│   ├── .env.example
│   ├── .gitignore
│   ├── Dockerfile
│   └── .dockerignore
│
├── data/
│   └── stock_data.csv
│
├── docker-compose.yml
└── README.md
```

## 📚 Documentation

All supplementary markdown files now live in [`docs/`](docs):

- [Architecture](docs/architecture.md) – service layout, data flow, dependencies
- [API Reference](docs/api-reference.md) – every backend endpoint with sample responses
- [Data Guide](docs/data-guide.md) – seeding workflow + verification checklist
- [Local Development](docs/local-development.md) – backend/frontend dev loops
- [Deployment](docs/deployment.md)
- [Testing](docs/testing.md)
- [UI & UX Improvements](docs/ui-ux.md)
- [Project Map](docs/project-map.md)
- [GitHub Setup](docs/github-setup.md) – guide for pushing to GitHub

Each document uses the updated localhost endpoints and reflects the current React + FastAPI stack.

## 🚀 Quick Start

### Option 1: Docker Compose (Recommended)

```bash
# Clone repository
git clone <repository-url>
cd janata-wifi-fullstack

# Start all services
docker-compose up --build

# Or run in background
docker-compose up -d --build

# Load data into database
docker-compose exec backend python load_data.py

# Access application
# Frontend: http://localhost:3000
# Backend API: http://localhost:8000
# API Docs: http://localhost:8000/docs
```

### Option 2: GitHub Setup

```bash
# Clone the repository
git clone <your-github-repo-url>
cd janata-wifi-fullstack

# Initialize git (if not already done)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit: Janata Wifi Stock Market Fullstack App"

# Add remote repository
git remote add origin <your-github-repo-url>

# Push to GitHub
git branch -M main
git push -u origin main
```

### Option 2: Local Development

#### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set environment
cp .env.example .env

# Initialize database
python main.py

# In another terminal, seed data
python seed_data.py ../data/stock_data.csv

# Run server (development)
uvicorn main:app --reload
```

#### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## 📚 API Documentation

### Base URL

```
http://localhost:8000/api/v1
```

### Endpoints

#### Get All Stock Data

```
GET /data/
Query Parameters:
  - page: int (default: 1)
  - page_size: int (default: 50, max: 100)
  - trade_code: string (optional)
  - start_date: date (optional, format: YYYY-MM-DD)
  - end_date: date (optional, format: YYYY-MM-DD)

Response:
{
  "total": 10000,
  "page": 1,
  "page_size": 50,
  "pages": 200,
  "data": [...]
}
```

#### Get Single Record

```
GET /data/{id}

Response:
{
  "id": 1,
  "date": "2023-01-01",
  "trade_code": "ABC",
  "open": 100.50,
  "high": 105.00,
  "low": 99.00,
  "close": 102.50,
  "volume": 150000,
  "created_at": "2023-01-01T00:00:00",
  "updated_at": "2023-01-01T00:00:00"
}
```

#### Create Record

```
POST /data/
Request Body:
{
  "date": "2023-01-01",
  "trade_code": "ABC",
  "open": 100.50,
  "high": 105.00,
  "low": 99.00,
  "close": 102.50,
  "volume": 150000
}
```

#### Update Record

```
PUT /data/{id}
Request Body: (all fields optional)
{
  "date": "2023-01-02",
  "close": 103.00,
  ...
}
```

#### Delete Record

```
DELETE /data/{id}
```

#### Get Trade Codes

```
GET /data/trade-codes/list

Response:
["ABC", "DEF", "GHI", ...]
```

#### Get Chart Data

```
GET /data/chart-data/{trade_code}?limit=365

Response:
[
  {
    "date": "2023-01-01",
    "close": 102.50,
    "open": 100.50,
    "high": 105.00,
    "low": 99.00,
    "volume": 150000,
    "trade_code": "ABC"
  },
  ...
]
```

## 🎨 Component Documentation

### StockDataTable

Editable table with inline editing, pagination, and CRUD operations.

**Props:**

- `data`: Array of stock records
- `loading`: Boolean
- `total`: Total records count
- `page`: Current page
- `pageSize`: Records per page
- `onPageChange`: Callback for page change
- `onPageSizeChange`: Callback for page size change
- `onEdit`: Callback for edit operation
- `onDelete`: Callback for delete operation
- `onSearch`: Callback for search

### Charts

- **CloseLineChart**: Displays closing price over time
- **CombinedVolumeCloseChart**: Shows volume and closing price correlation
- **VolumeDistributionPie**: Shows volume percentage by trade code

## 🔧 Configuration

### Environment Variables

**Backend (.env)**

```
DATABASE_URL=sqlite:///./janata_wifi.db
# For PostgreSQL:
# DATABASE_URL=postgresql://user:password@localhost:5432/janata_wifi

UVICORN_HOST=0.0.0.0
UVICORN_PORT=8000
ENVIRONMENT=development
DEBUG=True
```

**Frontend (.env.local)**

```
VITE_API_URL=http://localhost:8000/api/v1
```

## 📊 Data Format

### CSV Import Format

```csv
date,trade_code,high,low,open,close,volume
2023-01-01,ABC,105.00,99.00,100.50,102.50,150000
2023-01-02,ABC,106.00,100.00,101.00,104.00,160000
```

## 🚀 Deployment

### Deploy to Render (Backend)

1. Create account on [Render.com](https://render.com)
2. Connect GitHub repository
3. Create new Web Service
4. Set environment variables:
   ```
   DATABASE_URL=postgresql://...
   ENVIRONMENT=production
   ```
5. Deploy

### Deploy to Vercel/Netlify (Frontend)

1. Build: `npm run build`
2. Connect to Vercel/Netlify
3. Set build command: `npm run build`
4. Set output directory: `dist`
5. Set environment: `VITE_API_URL=https://your-backend-url/api/v1`

### Docker Push to Registry

```bash
# Build images
docker build -t janata-wifi-backend:latest ./backend
docker build -t janata-wifi-frontend:latest ./frontend

# Tag for registry
docker tag janata-wifi-backend:latest your-registry/janata-wifi-backend:latest
docker tag janata-wifi-frontend:latest your-registry/janata-wifi-frontend:latest

# Push
docker push your-registry/janata-wifi-backend:latest
docker push your-registry/janata-wifi-frontend:latest
```

## 📈 Performance Optimization

### Frontend Optimizations

1. **React Query Caching** - Automatic cache management with stale time
2. **Memoization** - Components wrapped with React.memo
3. **Code Splitting** - Lazy loading routes (ready for implementation)
4. **Virtualization** - React Window for large lists
5. **Image Optimization** - Lazy loading for charts

### Backend Optimizations

1. **Pagination** - Default limit of 50, max 100 records
2. **Database Indexing** - Indexes on frequently queried fields
3. **Connection Pooling** - SQLAlchemy connection management
4. **Query Optimization** - Efficient filtering and sorting

## 🐛 Troubleshooting

### Database Connection Issues

```bash
# Check backend logs
docker logs janata_wifi_backend

# Verify database is running
docker exec janata_wifi_db pg_isready
```

### Frontend Not Loading

- Check frontend logs: `npm run dev` output
- Verify API_URL configuration
- Check CORS settings in backend

### Data Not Showing

- Ensure CSV data is loaded: `python seed_data.py data/stock_data.csv`
- Verify database has records: Check admin panel or API
- Check API response in browser DevTools Network tab

## 📚 Learning Outcomes

### What I Learned

1. **Full-Stack Development**

   - Building complete applications from frontend to backend
   - API design and implementation
   - Database modeling and migrations

2. **React Advanced Patterns**

   - Custom hooks for data fetching
   - React Query for server state management
   - Component composition and reusability

3. **FastAPI & Python**

   - Building RESTful APIs with FastAPI
   - SQLAlchemy ORM usage
   - Pydantic for data validation

4. **Data Visualization**

   - Recharts library for charts
   - Multiple chart types (line, bar, pie, combined)
   - Real-time data visualization

5. **DevOps & Deployment**
   - Docker containerization
   - Docker Compose orchestration
   - Multi-stage builds for optimization

## 🎯 Challenges Faced

### 1. **State Management Complexity**

**Challenge**: Managing synchronized state between multiple components and the backend

**Solution**: Implemented React Query for automatic cache invalidation and synchronization

### 2. **Pagination & Large Datasets**

**Challenge**: Efficiently handling thousands of records in the UI

**Solution**:

- Implemented server-side pagination with limit/offset
- Added React Window for virtualization-ready structure
- Optimized API queries

### 3. **Real-time Data Updates**

**Challenge**: Keeping UI in sync with backend operations

**Solution**:

- Used React Query mutations with automatic cache invalidation
- Added optimistic updates for better UX

### 4. **Chart Performance**

**Challenge**: Rendering complex charts with large datasets

**Solution**:

- Limited chart data to last 365 days
- Implemented data aggregation on backend
- Added React.memo for chart components

### 5. **Database Migration**

**Challenge**: Supporting both SQLite (dev) and PostgreSQL (prod)

**Solution**:

- Abstracted database configuration
- Used SQLAlchemy for database-agnostic ORM
- Docker Compose handles environment separation

## 🔐 Security Considerations

1. **Input Validation**: Pydantic schemas validate all inputs
2. **SQL Injection**: SQLAlchemy ORM prevents SQL injection
3. **CORS**: Configure allowed origins in production
4. **Environment Variables**: Sensitive data in .env files
5. **Rate Limiting**: Ready to add rate limiting middleware
6. **Authentication**: Ready to add JWT authentication

## 📝 Future Enhancements

- [ ] User authentication and authorization
- [ ] WebSocket for real-time updates
- [ ] Advanced analytics and reporting
- [ ] Data export (CSV, Excel, PDF)
- [ ] Email notifications
- [ ] Mobile app (React Native)
- [ ] Machine learning predictions
- [ ] Redis caching layer

## 📞 Support

For issues or questions:

1. Check documentation in README
2. Review API docs at `/docs`
3. Check logs in Docker containers
4. Create issues in repository

## 📄 License

MIT License - Feel free to use in personal and commercial projects

## 🙏 Acknowledgments

- FastAPI documentation and community
- Material-UI component library
- Recharts visualization library
- React Query documentation
- Docker best practices guide

---

**Built with ❤️ for production-grade applications**
