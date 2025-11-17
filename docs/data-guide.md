# Data Guide & Seeding Workflow

Use this reference whenever you need to reload or verify the stock market dataset that powers the dashboard charts and CRUD table.

## Dataset Overview

- **Source file:** `data/stock_data.csv`
- **Columns:** `date, trade_code, high, low, open, close, volume`
- **Recommended unique trade codes:** at least 20 to show full “Top 20” charts.

## Seeding the Database

### 1. Local environment (virtualenv)

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # or source venv/bin/activate on macOS/Linux
pip install -r requirements.txt
python seed_data.py ../data/stock_data.csv
```

### 2. Docker container

```bash
docker compose exec backend python seed_data.py data/stock_data.csv
```

> The script truncates the SQLite database at `backend/janata_wifi.db` before re‑inserting rows, so you always start from a clean slate.

## Verifying the Load

Once seeding finishes, hit these URLs:

| Check | URL |
| --- | --- |
| API health | `http://localhost:8000/health` |
| All data (paginated) | `http://localhost:8000/api/v1/data/` |
| Trade codes list | `http://localhost:8000/api/v1/data/trade-codes/list` |
| Chart data for a code | `http://localhost:8000/api/v1/data/chart-data/1JANATAMF?limit=365` |
| Swagger docs | `http://localhost:8000/docs` |

> **Tip:** The dashboard fetches up to **5,000** rows to compile the “Top 20 Trade Codes”. Make sure the CSV contains at least 20 distinct `trade_code` values, otherwise the charts will only show the available ones.

## Refresh Workflow

1. Update `data/stock_data.csv` with new records.
2. Re-run the seeding command.
3. Restart Docker (or reload the backend process) so any in-memory caches reset.
4. Hard refresh the frontend (`http://localhost:3000`) to pull the new aggregated dataset.

That’s it—your data pipeline is now documented in one place.

