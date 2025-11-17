import json

# Sample JSON data for static JSON Model version
SAMPLE_STOCK_DATA = [
    {
        "id": 1,
        "date": "2024-01-02",
        "trade_code": "ABC",
        "high": 105.50,
        "low": 99.00,
        "open": 100.00,
        "close": 104.75,
        "volume": 2150000
    },
    {
        "id": 2,
        "date": "2024-01-03",
        "trade_code": "ABC",
        "high": 107.00,
        "low": 103.00,
        "open": 105.00,
        "close": 106.50,
        "volume": 2350000
    },
    {
        "id": 3,
        "date": "2024-01-04",
        "trade_code": "ABC",
        "high": 108.50,
        "low": 105.00,
        "open": 107.00,
        "close": 107.75,
        "volume": 2200000
    },
    {
        "id": 4,
        "date": "2024-01-02",
        "trade_code": "XYZ",
        "high": 52.50,
        "low": 48.00,
        "open": 50.00,
        "close": 51.75,
        "volume": 1150000
    },
    {
        "id": 5,
        "date": "2024-01-03",
        "trade_code": "XYZ",
        "high": 54.00,
        "low": 50.00,
        "open": 52.00,
        "close": 53.50,
        "volume": 1350000
    },
]


def generate_sample_json():
    """Generate sample JSON file for static frontend"""
    return json.dumps(SAMPLE_STOCK_DATA, indent=2)


if __name__ == "__main__":
    print(generate_sample_json())
