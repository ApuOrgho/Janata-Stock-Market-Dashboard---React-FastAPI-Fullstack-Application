#!/bin/bash

# Start services
echo "Starting Janata Wifi services..."
docker-compose up -d

# Wait for services to be ready
echo "Waiting for services to be healthy..."
sleep 5

# Load sample data
echo "Loading sample data..."
docker exec janata_wifi_backend python seed_data.py ./data/stock_data.csv

echo "✅ Services started successfully!"
echo ""
echo "Access points:"
echo "  Frontend: http://localhost:3000"
echo "  Backend API: http://localhost:8000"
echo "  API Docs: http://localhost:8000/docs"
echo "  Database: localhost:5432"
