# Testing Guide for Janata Wifi Stock Market Application

## Backend Testing

### Unit Tests

Create `backend/tests/test_crud.py`:

```python
import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.db import Base
from app.crud import StockDataCRUD
from app.models import StockData
from app.schemas import StockDataCreate
from datetime import date

# Test database setup
SQLALCHEMY_TEST_DATABASE_URL = "sqlite:///./test.db"

@pytest.fixture
def test_db():
    engine = create_engine(SQLALCHEMY_TEST_DATABASE_URL)
    Base.metadata.create_all(bind=engine)
    TestingSessionLocal = sessionmaker(bind=engine)
    db = TestingSessionLocal()
    yield db
    db.close()
    Base.metadata.drop_all(bind=engine)

def test_create_stock_data(test_db):
    data = StockDataCreate(
        date=date(2024, 1, 1),
        trade_code="TEST",
        high=100.0,
        low=90.0,
        open=95.0,
        close=98.0,
        volume=1000
    )
    result = StockDataCRUD.create(test_db, data)
    assert result.id is not None
    assert result.trade_code == "TEST"

def test_get_by_id(test_db):
    # Create first
    data = StockDataCreate(...)
    created = StockDataCRUD.create(test_db, data)

    # Get
    result = StockDataCRUD.get_by_id(test_db, created.id)
    assert result.id == created.id

def test_delete(test_db):
    # Create
    data = StockDataCreate(...)
    created = StockDataCRUD.create(test_db, data)

    # Delete
    success = StockDataCRUD.delete(test_db, created.id)
    assert success is True

    # Verify deleted
    result = StockDataCRUD.get_by_id(test_db, created.id)
    assert result is None
```

### Run Tests

```bash
cd backend
pip install pytest pytest-asyncio

# Run all tests
pytest

# Run with coverage
pytest --cov=app
```

## Frontend Testing

### Component Tests

Create `frontend/src/components/__tests__/StockDataTable.test.jsx`:

```javascript
import { render, screen, fireEvent } from "@testing-library/react";
import StockDataTable from "../StockDataTable";

describe("StockDataTable", () => {
  const mockData = [
    {
      id: 1,
      date: "2024-01-01",
      trade_code: "ABC",
      open: 100,
      high: 105,
      low: 95,
      close: 102,
      volume: 1000,
    },
  ];

  test("renders table with data", () => {
    render(<StockDataTable data={mockData} total={1} page={1} pageSize={10} />);

    expect(screen.getByText("ABC")).toBeInTheDocument();
  });

  test("handles edit mode", () => {
    const { container } = render(<StockDataTable data={mockData} />);

    const editButton = screen.getByTitle("Edit");
    fireEvent.click(editButton);

    expect(container.querySelector('input[type="date"]')).toBeInTheDocument();
  });

  test("pagination works correctly", () => {
    render(<StockDataTable data={mockData} total={100} pageSize={10} />);

    expect(screen.getByText("1-10 of 100")).toBeInTheDocument();
  });
});
```

### Run Frontend Tests

```bash
cd frontend
npm install --save-dev @testing-library/react @testing-library/jest-dom vitest

# Run tests
npm test

# Run with coverage
npm test -- --coverage
```

## API Testing

### Using cURL

```bash
# Get all data
curl -X GET "http://localhost:8000/api/v1/data/" \
  -H "Content-Type: application/json"

# Get by ID
curl -X GET "http://localhost:8000/api/v1/data/1"

# Create record
curl -X POST "http://localhost:8000/api/v1/data/" \
  -H "Content-Type: application/json" \
  -d '{
    "date": "2024-01-01",
    "trade_code": "ABC",
    "open": 100,
    "high": 105,
    "low": 95,
    "close": 102,
    "volume": 1000
  }'

# Update record
curl -X PUT "http://localhost:8000/api/v1/data/1" \
  -H "Content-Type: application/json" \
  -d '{"close": 103}'

# Delete record
curl -X DELETE "http://localhost:8000/api/v1/data/1"
```

### Using Postman

1. Create collection "Janata Wifi API"
2. Add requests:
   - GET /api/v1/data/
   - GET /api/v1/data/{id}
   - POST /api/v1/data/
   - PUT /api/v1/data/{id}
   - DELETE /api/v1/data/{id}

### Using API Documentation

Navigate to: `http://localhost:8000/docs`

This opens interactive Swagger UI for testing all endpoints.

## Performance Testing

### Load Testing with Locust

Create `backend/locustfile.py`:

```python
from locust import HttpUser, task, between

class APIUser(HttpUser):
    wait_time = between(1, 2)

    @task
    def get_data(self):
        self.client.get("/api/v1/data/?page=1&page_size=50")

    @task
    def get_trade_codes(self):
        self.client.get("/api/v1/data/trade-codes/list")

    @task
    def create_data(self):
        self.client.post("/api/v1/data/", json={
            "date": "2024-01-01",
            "trade_code": "TEST",
            "open": 100,
            "high": 105,
            "low": 95,
            "close": 102,
            "volume": 1000
        })
```

Run:

```bash
pip install locust
locust -f locustfile.py -u 10 -r 2 -t 1m
```

## Manual Testing Checklist

### Frontend

- [ ] Table renders with data
- [ ] Search filters work
- [ ] Pagination works
- [ ] Edit mode works
- [ ] Save changes persist
- [ ] Delete confirmation works
- [ ] Charts render correctly
- [ ] Trade code filter works
- [ ] Responsive on mobile
- [ ] Error messages display

### Backend

- [ ] Database seeding works
- [ ] All CRUD endpoints work
- [ ] Pagination works
- [ ] Filtering works
- [ ] Validation rejects invalid data
- [ ] Error responses are correct
- [ ] Health check endpoint works

### Docker

- [ ] Containers start successfully
- [ ] Frontend accessible at port 3000
- [ ] Backend accessible at port 8000
- [ ] Database accessible at port 5432
- [ ] Data persists after restart
- [ ] Logs are readable

## End-to-End Testing

Create `e2e.test.js`:

```javascript
describe("E2E: Stock Data Management", () => {
  before(() => {
    cy.visit("http://localhost:3000");
  });

  it("should display dashboard", () => {
    cy.contains("Janata Wifi Stock Market Dashboard").should("be.visible");
  });

  it("should filter by trade code", () => {
    cy.get("select").select("ABC");
    cy.get("table").should("contain", "ABC");
  });

  it("should edit and save data", () => {
    cy.get("button").contains("Edit").first().click();
    cy.get('input[type="number"]').first().clear().type("105");
    cy.get("button").contains("Save").click();
    cy.contains("updated successfully").should("be.visible");
  });
});
```

Run:

```bash
npm install cypress --save-dev
npx cypress open
```

## Continuous Integration

Create `.github/workflows/test.yml`:

```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest

    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: postgres

    steps:
      - uses: actions/checkout@v2

      - name: Set up Python
        uses: actions/setup-python@v2
        with:
          python-version: 3.11

      - name: Install backend dependencies
        run: pip install -r backend/requirements.txt pytest

      - name: Run backend tests
        run: cd backend && pytest

      - name: Set up Node
        uses: actions/setup-node@v2
        with:
          node-version: 18

      - name: Install frontend dependencies
        run: cd frontend && npm install

      - name: Run frontend tests
        run: cd frontend && npm test
```
