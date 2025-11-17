"""
Script to clear all data from the database
Run this from the backend directory: python clear_database.py
"""

import os
import sys

# Add current directory to path so we can import app modules
sys.path.insert(0, os.path.dirname(__file__))

from seed_data import clear_database

if __name__ == "__main__":
    print("=" * 60)
    print("CLEAR DATABASE SCRIPT")
    print("=" * 60)
    print("\nWARNING: This will delete ALL data from the database!")
    print("Press Ctrl+C to cancel, or wait 3 seconds to continue...")
    
    try:
        import time
        time.sleep(3)
    except KeyboardInterrupt:
        print("\nCancelled.")
        sys.exit(0)
    
    print("\nClearing database...")
    deleted_count = clear_database()
    
    print(f"\n[SUCCESS] Cleared {deleted_count} records from database")
    print("Database is now empty. Use load_data.py to load new data.")

