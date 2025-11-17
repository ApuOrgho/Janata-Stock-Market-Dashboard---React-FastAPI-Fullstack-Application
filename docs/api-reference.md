# 🔗 Complete Backend URLs Guide & Data Verification

## 📍 All Accessible Backend URLs

### **Base URL:** `http://localhost:8000`

---

## 🏠 **Root & System Endpoints**

| Method | URL                            | Description                       | Expected Response                                     |
| ------ | ------------------------------ | --------------------------------- | ----------------------------------------------------- |
| `GET`  | `http://localhost:8000/`       | Root welcome message              | JSON with API info                                    |
| `GET`  | `http://localhost:8000/health` | Health check                      | `{"status": "healthy", "service": "Janata Wifi API"}` |
| `GET`  | `http://localhost:8000/docs`   | **Interactive API Documentation** | Swagger UI (HTML page)                                |
| `GET`  | `http://localhost:8000/redoc`  | Alternative API docs              | ReDoc (HTML page)                                     |

---

## 📊 **Stock Data API Endpoints** (Prefix: `/api/v1/data`)

### **1. Get All Stock Data (Paginated)**

```
GET http://localhost:8000/api/v1/data/
```

**Query Parameters:**

- `page` (default: 1) - Page number
- `page_size` (default: 50, max: 10000) - Records per page
- `trade_code` (optional) - Filter by trade code
- `start_date` (optional) - Filter from date (YYYY-MM-DD)
- `end_date` (optional) - Filter to date (YYYY-MM-DD)

**Example URLs:**

```
http://localhost:8000/api/v1/data/
http://localhost:8000/api/v1/data/?page=1&page_size=10
http://localhost:8000/api/v1/data/?trade_code=TRADECODE1
http://localhost:8000/api/v1/data/?start_date=2024-01-01&end_date=2024-12-31
```

**Expected Response (with data):**

```json
{
  "total": 100,
  "page": 1,
  "page_size": 50,
  "pages": 2,
  "data": [
    {
      "id": 1,
      "date": "2024-01-01",
      "trade_code": "TRADECODE1",
      "high": 150.5,
      "low": 140.2,
      "open": 145.0,
      "close": 148.3,
      "volume": 1000000,
      "created_at": "2024-01-01T10:00:00",
      "updated_at": "2024-01-01T10:00:00"
    },
    ...
  ]
}
```

**Expected Response (NO DATA - Empty Database):**

```json
{
  "total": 0,
  "page": 1,
  "page_size": 50,
  "pages": 0,
  "data": []
}
```

---

### **2. Get Single Stock Record by ID**

```
GET http://localhost:8000/api/v1/data/{id}
```

**Example:**

```
http://localhost:8000/api/v1/data/1
```

**Expected Response (with data):**

```json
{
  "id": 1,
  "date": "2024-01-01",
  "trade_code": "TRADECODE1",
  "high": 150.5,
  "low": 140.2,
  "open": 145.0,
  "close": 148.3,
  "volume": 1000000,
  "created_at": "2024-01-01T10:00:00",
  "updated_at": "2024-01-01T10:00:00"
}
```

**Expected Response (NO DATA):**

```json
{
  "detail": "Stock data not found"
}
```

Status: `404 Not Found`

---

### **3. Get All Trade Codes**

```
GET http://localhost:8000/api/v1/data/trade-codes/list
```

**Expected Response (with data):**

```json
["TRADECODE1", "TRADECODE2", "TRADECODE3"]
```

**Expected Response (NO DATA - Empty Database):**

```json
[]
```

---

### **4. Get Chart Data for Trade Code**

```
GET http://localhost:8000/api/v1/data/chart-data/{trade_code}?limit=365
```

**Query Parameters:**

- `limit` (default: 365, max: 100000) - Number of records to return

**Example:**

```
http://localhost:8000/api/v1/data/chart-data/TRADECODE1?limit=100
```

**Expected Response (with data):**

```json
[
  {
    "date": "2024-01-01",
    "close": 148.3,
    "open": 145.0,
    "high": 150.5,
    "low": 140.2,
    "volume": 1000000,
    "trade_code": "TRADECODE1"
  },
  ...
]
```

**Expected Response (NO DATA):**

```json
[]
```

---

### **5. Create New Stock Record**

```
POST http://localhost:8000/api/v1/data/
```

**Request Body (JSON):**

```json
{
  "date": "2024-01-01",
  "trade_code": "NEWCODE",
  "high": 150.5,
  "low": 140.2,
  "open": 145.0,
  "close": 148.3,
  "volume": 1000000
}
```

**Expected Response:**

```json
{
  "id": 1,
  "date": "2024-01-01",
  "trade_code": "NEWCODE",
  ...
}
```

Status: `201 Created`

---

### **6. Update Stock Record**

```
PUT http://localhost:8000/api/v1/data/{id}
```

**Request Body (JSON - all fields optional):**

```json
{
  "close": 150.0,
  "volume": 2000000
}
```

---

### **7. Delete Stock Record**

```
DELETE http://localhost:8000/api/v1/data/{id}
```

**Expected Response:**
Status: `204 No Content` (empty body)

---

## 🔍 **How to Verify if Backend Has Data**

### **Method 1: Check via Browser**

1. **Open Swagger UI (Easiest):**

   - Go to: `http://localhost:8000/docs`
   - Click on `GET /api/v1/data/`
   - Click "Try it out"
   - Click "Execute"
   - Look at the response:
     - **Has Data:** `"total": > 0` and `"data": [...]` with records
     - **No Data:** `"total": 0` and `"data": []`

2. **Check Trade Codes:**

   - In Swagger UI, try `GET /api/v1/data/trade-codes/list`
   - **Has Data:** Returns array with trade codes like `["CODE1", "CODE2"]`
   - **No Data:** Returns empty array `[]`

3. **Direct URL Test:**
   - Open browser: `http://localhost:8000/api/v1/data/`
   - **Has Data:** You'll see JSON with `"total": X` where X > 0
   - **No Data:** You'll see `"total": 0` and `"data": []`

---

### **Method 2: Check via PowerShell/Command Line**

```powershell
# Check if backend is running
curl http://localhost:8000/health

# Check total records
curl http://localhost:8000/api/v1/data/

# Check trade codes
curl http://localhost:8000/api/v1/data/trade-codes/list
```

**What to look for:**

- If `"total": 0` → **Database is EMPTY**
- If `"total": > 0` → **Database has DATA**

---

### **Method 3: Check Database File Directly**

The database file is located at:

```
backend/janata_wifi.db
```

**Check if file exists and has size:**

```powershell
cd backend
dir janata_wifi.db
```

- **If file doesn't exist or is 0 bytes** → Database is empty
- **If file exists and has size** → Database might have data (but could still be empty tables)

---

## 📥 **How to Load Data into Database**

If your database is empty, you need to seed it with data:

### **Option 1: Using Seed Script (if CSV file exists)**

```powershell
cd backend
.\venv\Scripts\activate
python seed_data.py path/to/your/stock_data.csv
```

**Expected CSV format:**

```csv
date,trade_code,high,low,open,close,volume
2024-01-01,TRADECODE1,150.5,140.2,145.0,148.3,1000000
2024-01-02,TRADECODE1,152.0,148.0,148.5,150.0,1200000
```

### **Option 2: Create Data via API**

Use Swagger UI (`http://localhost:8000/docs`):

1. Go to `POST /api/v1/data/`
2. Click "Try it out"
3. Enter JSON data:

```json
{
  "date": "2024-01-01",
  "trade_code": "TESTCODE",
  "high": 150.5,
  "low": 140.2,
  "open": 145.0,
  "close": 148.3,
  "volume": 1000000
}
```

4. Click "Execute"
5. Repeat to add more records

### **Option 3: Create Sample Data Script**

Create a file `backend/create_sample_data.py`:

```python
from app.db import SessionLocal
from app.models import StockData
from datetime import date

db = SessionLocal()

# Create sample records
sample_data = [
    StockData(
        date=date(2024, 1, 1),
        trade_code="CODE1",
        high=150.5,
        low=140.2,
        open=145.0,
        close=148.3,
        volume=1000000
    ),
    StockData(
        date=date(2024, 1, 2),
        trade_code="CODE1",
        high=152.0,
        low=148.0,
        open=148.5,
        close=150.0,
        volume=1200000
    ),
]

for data in sample_data:
    db.add(data)

db.commit()
db.close()
print("Sample data created!")
```

Run it:

```powershell
cd backend
.\venv\Scripts\activate
python create_sample_data.py
```

---

## ✅ **Quick Verification Checklist**

### **Step 1: Is Backend Running?**

- ✅ Open: `http://localhost:8000/health`
- ✅ Should return: `{"status": "healthy"}`

### **Step 2: Does Database Have Data?**

- ✅ Open: `http://localhost:8000/api/v1/data/`
- ✅ Check `"total"` field:
  - If `"total": 0` → **NO DATA** (need to seed)
  - If `"total": > 0` → **HAS DATA** ✅

### **Step 3: Check Trade Codes**

- ✅ Open: `http://localhost:8000/api/v1/data/trade-codes/list`
- ✅ If returns `[]` → No trade codes (database empty)
- ✅ If returns `["CODE1", "CODE2"]` → Has data ✅

### **Step 4: Test Single Record**

- ✅ Open: `http://localhost:8000/api/v1/data/1`
- ✅ If returns 404 → No record with ID 1
- ✅ If returns JSON → Has data ✅

---

## 🎯 **Summary: How to Know if Backend Has Data**

| Endpoint                            | Has Data Response             | No Data Response          |
| ----------------------------------- | ----------------------------- | ------------------------- |
| `GET /api/v1/data/`                 | `"total": 100, "data": [...]` | `"total": 0, "data": []`  |
| `GET /api/v1/data/trade-codes/list` | `["CODE1", "CODE2"]`          | `[]`                      |
| `GET /api/v1/data/1`                | JSON object with data         | `{"detail": "not found"}` |
| `GET /api/v1/data/chart-data/CODE1` | Array with chart data         | `[]`                      |

---

## 🚀 **Best Way to Test Everything**

**Use Swagger UI** - It's the easiest:

1. Start backend: `uvicorn main:app --reload --host 0.0.0.0 --port 8000`
2. Open: `http://localhost:8000/docs`
3. Test each endpoint by clicking "Try it out" → "Execute"
4. See responses directly in the browser

This shows you:

- ✅ Which endpoints work
- ✅ What data is returned
- ✅ If database is empty or has data
- ✅ Error messages if something fails

---

## 📝 **Quick Reference: All URLs**

```
Root & System:
http://localhost:8000/
http://localhost:8000/health
http://localhost:8000/docs
http://localhost:8000/redoc

Data Endpoints:
http://localhost:8000/api/v1/data/
http://localhost:8000/api/v1/data/{id}
http://localhost:8000/api/v1/data/trade-codes/list
http://localhost:8000/api/v1/data/chart-data/{trade_code}
```

---

**Remember:** If you see `"total": 0` or empty arrays `[]`, your database is empty and you need to load data first!
