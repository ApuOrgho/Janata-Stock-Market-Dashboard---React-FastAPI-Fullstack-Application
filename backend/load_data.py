"""
Quick script to load CSV data into database
This script will CLEAR all existing data and load fresh data from CSV
Run this from the backend directory: python load_data.py
"""

import os
import sys

# Add current directory to path so we can import app modules
sys.path.insert(0, os.path.dirname(__file__))

from seed_data import load_csv_data, clear_database

if __name__ == "__main__":
    # Get the CSV file path (one level up from backend folder)
    project_root = os.path.dirname(os.path.dirname(__file__))
    csv_path = os.path.join(project_root, "data", "stock_data.csv")
    
    print("=" * 60)
    print("DATABASE DATA RELOAD SCRIPT")
    print("=" * 60)
    print(f"\nCSV file: {csv_path}")
    print(f"File exists: {os.path.exists(csv_path)}")
    
    if not os.path.exists(csv_path):
        print(f"\nERROR: CSV file not found at {csv_path}")
        print("Please check the file path.")
        sys.exit(1)
    
    # Ask for confirmation (optional - can be removed for automation)
    print("\nThis will:")
    print("  1. CLEAR all existing data from database")
    print("  2. Load fresh data from CSV file")
    print("\nStarting data reload...")
    
    # Load data (clear_existing=True by default)
    load_csv_data(csv_path, clear_existing=True)
    
    print("\n" + "=" * 60)
    print("[SUCCESS] Data reload complete!")
    print("=" * 60)
    print("\nNext steps:")
    print("  1. Restart your backend server if it's running")
    print("  2. Check API endpoints to verify new data")
    print("  3. Visit http://127.0.0.1:8000/api/v1/data/ to see the data")

