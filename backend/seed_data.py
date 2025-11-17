"""
Data seeding utility - Load CSV data into database
"""

import csv
from datetime import datetime
from sqlalchemy.orm import Session
from app.db import engine, Base, SessionLocal
from app.models import StockData
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


def clear_database():
    """
    Clear all existing stock data from database
    """
    db = SessionLocal()
    try:
        # Delete all records
        deleted_count = db.query(StockData).delete()
        db.commit()
        logger.info(f"Cleared {deleted_count} existing records from database")
        return deleted_count
    except Exception as e:
        logger.error(f"Error clearing database: {e}")
        db.rollback()
        raise
    finally:
        db.close()


def load_csv_data(csv_file_path: str, clear_existing: bool = True):
    """
    Load stock data from CSV file into database
    Expected CSV columns: date, trade_code, high, low, open, close, volume
    
    Args:
        csv_file_path: Path to CSV file
        clear_existing: If True, clear all existing data before loading (default: True)
    """
    # Create tables
    Base.metadata.create_all(bind=engine)

    # Clear existing data if requested
    if clear_existing:
        logger.info("Clearing existing data from database...")
        clear_database()

    db = SessionLocal()
    count = 0

    try:
        with open(csv_file_path, "r", encoding="utf-8-sig") as file:  # utf-8-sig handles BOM
            reader = csv.DictReader(file)
            
            # Normalize headers - remove BOM and whitespace
            if reader.fieldnames:
                normalized_headers = {h.strip().lstrip('\ufeff'): h for h in reader.fieldnames}
                # Create a new reader with normalized headers
                file.seek(0)  # Reset file pointer
                file.readline()  # Skip header line
                reader = csv.DictReader(file, fieldnames=['date', 'trade_code', 'high', 'low', 'open', 'close', 'volume'])
            
            logger.info(f"CSV headers: {reader.fieldnames}")
            row_count = 0

            for row in reader:
                row_count += 1
                # Skip empty rows - check both 'date' and possible BOM version
                date_value = row.get("date") or row.get("\ufeffdate") or row.get("date".lstrip('\ufeff'))
                if not date_value:
                    continue

                try:
                    # Parse date - handle BOM in date field
                    date_str = (row.get("date") or row.get("\ufeffdate") or "").strip().lstrip('\ufeff')
                    try:
                        date_obj = datetime.strptime(date_str, "%Y-%m-%d").date()
                    except ValueError:
                        # Try alternative format if needed
                        date_obj = datetime.strptime(date_str, "%d-%m-%Y").date()

                    # Helper function to parse numbers with commas
                    def parse_number(value, default=0):
                        """Parse number string, removing commas and quotes"""
                        if not value or value == "0":
                            return default
                        try:
                            # Remove quotes, commas, and spaces
                            cleaned = str(value).strip().strip('"').strip("'").replace(",", "").replace(" ", "")
                            if not cleaned or cleaned == "":
                                return default
                            return float(cleaned)
                        except (ValueError, AttributeError):
                            return default

                    # Parse all numeric fields - handle comma-separated numbers
                    high = parse_number(row.get("high"), 0.0)
                    low = parse_number(row.get("low"), 0.0)
                    open_price = parse_number(row.get("open"), 0.0)
                    close = parse_number(row.get("close"), 0.0)
                    volume = int(parse_number(row.get("volume"), 0))

                    # Get trade code
                    trade_code = row.get("trade_code", "").strip()
                    if not trade_code:
                        logger.warning(f"Skipping row with empty trade_code: {row}")
                        continue

                    # Create StockData instance
                    stock_data = StockData(
                        date=date_obj,
                        trade_code=trade_code,
                        high=high,
                        low=low,
                        open=open_price,
                        close=close,
                        volume=volume,
                    )

                    db.add(stock_data)
                    count += 1

                    # Batch insert for performance
                    if count % 1000 == 0:
                        db.commit()
                        logger.info(f"Inserted {count} records")

                except (ValueError, KeyError) as e:
                    logger.warning(f"Skipping row with error: {row}, error: {e}")
                    continue
                except Exception as e:
                    logger.error(f"Unexpected error processing row: {row}, error: {e}")
                    continue

        # Final commit
        db.commit()
        logger.info(f"Processed {row_count} rows from CSV")
        logger.info(f"Successfully loaded {count} records into database")

    except FileNotFoundError:
        logger.error(f"CSV file not found: {csv_file_path}")
    except Exception as e:
        logger.error(f"Error loading CSV data: {e}")
        db.rollback()
    finally:
        db.close()


if __name__ == "__main__":
    import sys
    import os
    if len(sys.argv) > 1:
        csv_path = sys.argv[1]
    else:
        # Default path: from backend folder, go up one level to data folder
        csv_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", "stock_data.csv")
    
    logger.info(f"Loading data from: {csv_path}")
    load_csv_data(csv_path)
