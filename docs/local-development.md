## Local Development Playbook

Follow these steps when you want to run the backend and frontend without Docker.

### Backend (FastAPI)

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # or source venv/bin/activate on macOS/Linux
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

- API root: `http://localhost:8000/`
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`
- Health check: `http://localhost:8000/health`

### Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev -- --host --port 3000
```

- App: `http://localhost:3000`
- The frontend proxies `/api` calls to `http://localhost:8000`, so no extra configuration is needed in dev.

### Seed data (optional but recommended)

```bash
cd backend
python seed_data.py ../data/stock_data.csv
```

Run this whenever you need a fresh dataset (e.g., to ensure the “Top 20 Trade Codes” charts display 20 unique tickers).
