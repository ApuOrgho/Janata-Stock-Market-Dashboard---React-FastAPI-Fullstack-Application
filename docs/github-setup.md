# GitHub Repository Setup Guide

## Prerequisites

- Git installed on your system
- GitHub account
- Repository created on GitHub (empty or with README)

## Step-by-Step Setup

### 1. Initialize Git Repository (if not already done)

```bash
git init
```

### 2. Add All Files

```bash
git add .
```

This will include:
- ✅ All source code (frontend & backend)
- ✅ All Docker files (Dockerfile, docker-compose.yml, .dockerignore, nginx.conf)
- ✅ Documentation (README.md, docs/)
- ✅ Configuration files
- ✅ Shell scripts (start.sh, stop.sh, etc.)

**Excluded (via .gitignore):**
- ❌ node_modules/
- ❌ venv/
- ❌ __pycache__/
- ❌ *.db files
- ❌ .env files
- ❌ Build outputs (dist/, build/)

### 3. Create Initial Commit

```bash
git commit -m "Initial commit: Janata Wifi Stock Market Fullstack Application"
```

### 4. Add GitHub Remote

```bash
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
```

Replace `YOUR_USERNAME` and `YOUR_REPO_NAME` with your actual GitHub username and repository name.

### 5. Set Main Branch

```bash
git branch -M main
```

### 6. Push to GitHub

```bash
git push -u origin main
```

## Verification

After pushing, verify on GitHub that all Docker files are present:

- ✅ `docker-compose.yml` (root)
- ✅ `.dockerignore` (root, backend, frontend)
- ✅ `Dockerfile` (backend, frontend)
- ✅ `nginx.conf` (frontend)

## Future Updates

For future changes:

```bash
# Stage changes
git add .

# Commit
git commit -m "Description of changes"

# Push
git push
```

## Docker Files Included

All Docker-related files are tracked in the repository:

- **Root:**
  - `docker-compose.yml` - Main orchestration file
  - `.dockerignore` - Root-level Docker ignore rules

- **Backend:**
  - `Dockerfile` - Backend container definition
  - `.dockerignore` - Backend-specific ignore rules

- **Frontend:**
  - `Dockerfile` - Frontend container definition
  - `nginx.conf` - Nginx configuration for production
  - `.dockerignore` - Frontend-specific ignore rules

These files are essential for anyone cloning the repository to run the application with Docker.

