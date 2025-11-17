#!/bin/bash

# Build Backend
echo "Building backend..."
docker build -t janata-wifi-backend:latest ./backend

# Build Frontend
echo "Building frontend..."
docker build -t janata-wifi-frontend:latest ./frontend

# Tag images for registry (replace with your registry)
# docker tag janata-wifi-backend:latest your-registry/janata-wifi-backend:latest
# docker tag janata-wifi-frontend:latest your-registry/janata-wifi-frontend:latest

# Push to registry (uncomment to enable)
# docker push your-registry/janata-wifi-backend:latest
# docker push your-registry/janata-wifi-frontend:latest

echo "✅ Build complete!"
