# Deployment Guide - Janata Wifi Application

## Prerequisites

- Git repository configured
- Docker Hub/Registry account (optional)
- Render.com or similar PaaS account
- Domain name (optional)

## Option 1: Docker Deployment

### Local Docker

```bash
# Build and run locally
docker-compose up -d

# Access
Frontend: http://localhost:3000
Backend: http://localhost:8000
Docs: http://localhost:8000/docs
```

### Docker Swarm

```bash
# Initialize swarm
docker swarm init

# Deploy stack
docker stack deploy -c docker-compose.yml janata_wifi
```

### Kubernetes

Create `k8s/deployment.yaml`:

```yaml
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: janata-wifi-backend
spec:
  replicas: 2
  selector:
    matchLabels:
      app: janata-wifi-backend
  template:
    metadata:
      labels:
        app: janata-wifi-backend
    spec:
      containers:
        - name: backend
          image: your-registry/janata-wifi-backend:latest
          ports:
            - containerPort: 8000
          env:
            - name: DATABASE_URL
              valueFrom:
                secretKeyRef:
                  name: db-secret
                  key: url
---
apiVersion: v1
kind: Service
metadata:
  name: janata-wifi-backend
spec:
  ports:
    - port: 8000
      targetPort: 8000
  selector:
    app: janata-wifi-backend
```

Deploy:

```bash
kubectl apply -f k8s/
```

## Option 2: Render.com Deployment

### Backend on Render

1. Create new Web Service
2. Connect GitHub repository
3. Configure:
   ```
   Runtime: Python 3.11
   Build Command: pip install -r backend/requirements.txt
   Start Command: uvicorn main:app --host 0.0.0.0 --port $PORT
   Working Directory: backend/
   ```
4. Add PostgreSQL Database
5. Set Environment Variable:
   ```
   DATABASE_URL=<PostgreSQL connection string from Render>
   ```

### Frontend on Render

1. Create new Static Site
2. Connect GitHub repository
3. Configure:
   ```
   Build Command: cd frontend && npm install && npm run build
   Publish Directory: frontend/dist
   Environment: VITE_API_URL=https://your-backend-url/api/v1
   ```

## Option 3: Vercel/Netlify (Frontend)

### Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
cd frontend
vercel

# Configure environment
# Add VITE_API_URL in Vercel dashboard
```

### Netlify

```bash
# Connect GitHub to Netlify
# Build settings:
# Build command: npm run build
# Publish directory: dist
# Add VITE_API_URL in environment
```

## Option 4: AWS Deployment

### Backend on EC2

```bash
# SSH into instance
ssh -i key.pem ec2-user@instance-ip

# Install dependencies
sudo yum update
sudo yum install python3 pip postgresql

# Clone and setup
git clone your-repo
cd janata-wifi/backend
pip install -r requirements.txt

# Run with systemd
sudo cp janata-wifi.service /etc/systemd/system/
sudo systemctl start janata-wifi
```

### Backend on AWS Lambda

```bash
# Create Dockerfile for Lambda
FROM public.ecr.aws/lambda/python:3.11

COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .

CMD ["main.handler"]
```

## Option 5: DigitalOcean App Platform

1. Connect GitHub repository
2. Specify services:
   - Backend service
   - Frontend service
   - PostgreSQL database
3. Configure environment variables
4. Deploy

## Option 6: Heroku (Deprecated, but available via alternatives)

Use Railway.app or Render.com as modern alternatives.

## Production Checklist

### Frontend

- [ ] Environment variables set
- [ ] API URL points to production backend
- [ ] Build optimized (`npm run build`)
- [ ] CDN configured
- [ ] SSL certificate installed
- [ ] Gzip compression enabled
- [ ] Cache headers configured

### Backend

- [ ] Environment set to production
- [ ] Debug mode disabled
- [ ] Database backed up
- [ ] SSL certificate installed
- [ ] CORS configured for allowed origins
- [ ] Rate limiting enabled
- [ ] Logging configured
- [ ] Health check working

### Security

- [ ] Database password strong and secret
- [ ] API keys secured
- [ ] HTTPS enforced
- [ ] CORS whitelist configured
- [ ] SQL injection prevention (SQLAlchemy)
- [ ] XSS protection headers set
- [ ] Authentication added (if needed)

### Monitoring

- [ ] Uptime monitoring enabled
- [ ] Error logging configured
- [ ] Performance monitoring enabled
- [ ] Database backups automated
- [ ] Log aggregation setup

## Updating Deployment

### Docker Hub Push

```bash
# Build
docker build -t your-username/janata-wifi-backend:latest ./backend
docker build -t your-username/janata-wifi-frontend:latest ./frontend

# Push
docker push your-username/janata-wifi-backend:latest
docker push your-username/janata-wifi-frontend:latest
```

### Redeployment

```bash
# Pull latest and restart
docker-compose pull
docker-compose up -d

# Or on Render/Vercel, trigger redeploy from dashboard
```

## Troubleshooting Deployments

### Backend not starting

```bash
# Check logs
docker logs janata_wifi_backend

# Verify environment variables
docker exec janata_wifi_backend env | grep DATABASE
```

### Database connection issues

```bash
# Test connection
docker exec janata_wifi_backend python -c "
from app.db import SessionLocal
db = SessionLocal()
print('Connected!')
"
```

### Frontend blank page

- Check browser console for errors
- Verify API URL in Network tab
- Check CORS headers in backend

## Scaling

### Horizontal Scaling

```bash
# Scale backend to 3 replicas
docker service scale janata_backend=3

# Or in docker-compose
deploy:
  replicas: 3
```

### Database Optimization

```sql
-- Add indexes for faster queries
CREATE INDEX idx_date ON stock_data(date);
CREATE INDEX idx_trade_code ON stock_data(trade_code);
CREATE INDEX idx_date_tradecode ON stock_data(date, trade_code);

-- Enable connection pooling
ALTER SYSTEM SET max_connections = 200;
```

### Caching Layer

Add Redis:

```yaml
cache:
  image: redis:7-alpine
  ports:
    - "6379:6379"
```

## Backup Strategy

```bash
# Backup database
docker exec janata_wifi_db pg_dump -U janata > backup.sql

# Restore
cat backup.sql | docker exec -i janata_wifi_db psql -U janata

# Automated daily backups
0 2 * * * docker exec janata_wifi_db pg_dump -U janata > /backups/db-$(date +\%Y\%m\%d).sql
```

## Disaster Recovery

- Keep database backups offsite
- Document all configurations
- Test restore procedures regularly
- Monitor uptime continuously
- Have rollback plan ready
