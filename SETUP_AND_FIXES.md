# Project Setup and Fixes Documentation

## Overview

This document explains the issues found during project setup and the fixes applied to get the TerraWatt AI project running successfully.

## Project Description

**TerraWatt AI** is a geospatial renewable energy intelligence platform featuring:
- 3D Earth visualization using CesiumJS
- AI-powered renewable energy recommendations
- Real-time weather data integration
- Interactive geospatial data visualization with Kepler.gl
- FastAPI backend for ML predictions using CatBoost

## Issues Found and Fixes Applied

### 1. Backend Virtual Environment Issues

**Problem:**
- The existing virtual environment (`backend/venv`) had broken shebang paths pointing to a different directory (`HACKATHON_GLOBATECH` instead of `Globathon`)
- Executable permissions were missing on Python binaries and pip
- Virtual environment was corrupted and couldn't execute commands

**Solution:**
- Removed the broken virtual environment completely
- Created a fresh virtual environment using `python3 -m venv venv`
- Upgraded pip to the latest version
- All executables now have proper permissions

### 2. CatBoost Dependency Compatibility Issue

**Problem:**
- `catboost==1.2.2` specified in `requirements.txt` was incompatible with Python 3.12
- The old version required building from source, which failed due to dependency conflicts with PyYAML and other build dependencies

**Solution:**
- Updated `catboost` from version `1.2.2` to `1.2.7` in `requirements.txt`
- Version 1.2.7 has pre-built wheels for Python 3.12, eliminating build issues
- Successfully installed with all dependencies (numpy, pandas, matplotlib, scipy, etc.)

### 3. Missing Backend Dependencies

**Problem:**
- Backend Python dependencies were not installed in the virtual environment
- Running the backend resulted in `ModuleNotFoundError: No module named 'numpy'`

**Solution:**
- Installed all dependencies from `requirements.txt`:
  - fastapi==0.104.1
  - uvicorn[standard]==0.24.0
  - httpx==0.25.2
  - pydantic==2.5.0
  - python-dotenv==1.0.0
  - catboost==1.2.7 (updated)
  - numpy==1.26.4

### 4. Frontend Binary Permissions

**Problem:**
- npm-installed binaries (like `vite`) in `node_modules/.bin/` lacked execute permissions
- Running `npm run dev` resulted in "Permission denied" errors

**Solution:**
- Added execute permissions to all binaries in `node_modules/.bin/`
- Frontend dev server now starts successfully

### 5. Port Configuration

**Problem:**
- Backend was configured to run on port 8000, but there were conflicts
- Frontend expected backend on port 8000 by default

**Solution:**
- Backend now runs on port **8010** to avoid conflicts
- Frontend configured with `VITE_API_BASE_URL=http://127.0.0.1:8010` environment variable
- Frontend runs on port **3001** (port 3000 was in use)

## Current Project Status

### ✅ Backend Status
- **Status:** Running successfully
- **Port:** 8010
- **URL:** http://127.0.0.1:8010
- **Health Check:** http://127.0.0.1:8010/health
- **API Docs:** http://127.0.0.1:8010/docs (Swagger UI)
- **All dependencies installed:** Yes
- **Virtual environment:** Fresh and working

### ✅ Frontend Status
- **Status:** Running successfully
- **Port:** 3001
- **URL:** http://localhost:3001/
- **Dependencies installed:** Yes
- **Backend connection:** Configured to http://127.0.0.1:8010

## How to Run the Project

### Prerequisites
- Python 3.12+
- Node.js 18+
- npm or yarn

### Step 1: Backend Setup

```bash
cd backend

# Create virtual environment (if not exists)
python3 -m venv venv

# Activate virtual environment
source venv/bin/activate  # Linux/Mac
# OR
venv\Scripts\activate  # Windows

# Install dependencies
pip install -r requirements.txt

# Start backend server
python -m uvicorn app.main:app --host 127.0.0.1 --port 8010
```

**Backend will be available at:** http://127.0.0.1:8010

### Step 2: Frontend Setup

```bash
# From project root directory
cd /home/aryan-budukh/Desktop/Globathon

# Install dependencies (if not already done)
npm install

# Set environment variables and start dev server
VITE_CESIUM_ION_TOKEN=your_token_here \
VITE_OPENCAGE_API_KEY=your_key_here \
VITE_OPENWEATHER_API_KEY=your_key_here \
VITE_API_BASE_URL=http://127.0.0.1:8010 \
npm run dev
```

**Frontend will be available at:** http://localhost:3001 (or next available port)

### Alternative: Using npm scripts

You can also use the npm scripts defined in `package.json`:

```bash
# Start backend only
npm run dev:backend

# Start frontend only
npm run dev

# Start both (requires concurrently package)
npm run dev:all
```

**Note:** The `dev:backend` script uses port 8000 by default. If you want to use port 8010, modify the script or run the backend manually.

## Environment Variables

Create a `.env` file in the project root (optional, but recommended):

```env
# Cesium Ion Token (for 3D globe)
VITE_CESIUM_ION_TOKEN=your_cesium_token_here

# OpenCage API Key (for geocoding)
VITE_OPENCAGE_API_KEY=your_opencage_key_here

# OpenWeather API Key (optional, for weather fallback)
VITE_OPENWEATHER_API_KEY=your_openweather_key_here

# Backend API URL
VITE_API_BASE_URL=http://127.0.0.1:8010
```

## API Endpoints

### Backend API (Port 8010)

- **Health Check:** `GET http://127.0.0.1:8010/health`
- **Root:** `GET http://127.0.0.1:8010/`
- **Geocode:** `POST http://127.0.0.1:8010/api/geocode`
- **Search Locations:** `GET http://127.0.0.1:8010/api/geocode/search?q={query}`
- **Reverse Geocode:** `GET http://127.0.0.1:8010/api/geocode/reverse?lat={lat}&lon={lon}`
- **Predict:** `POST http://127.0.0.1:8010/api/predict`
- **API Documentation:** http://127.0.0.1:8010/docs (Swagger UI)

## Files Modified

1. **backend/requirements.txt**
   - Changed `catboost==1.2.2` → `catboost==1.2.7`

2. **backend/venv/**
   - Completely recreated (removed old, created new)

3. **node_modules/.bin/**
   - Added execute permissions to all binaries

## Troubleshooting

### Backend won't start

1. Check if virtual environment is activated:
   ```bash
   which python  # Should point to venv/bin/python
   ```

2. Verify dependencies are installed:
   ```bash
   pip list | grep fastapi
   pip list | grep catboost
   ```

3. Check if port 8010 is available:
   ```bash
   lsof -i :8010  # Linux/Mac
   netstat -ano | findstr :8010  # Windows
   ```

### Frontend won't start

1. Verify node_modules are installed:
   ```bash
   ls node_modules/.bin/vite
   ```

2. Check if binaries have execute permissions:
   ```bash
   ls -l node_modules/.bin/vite
   ```

3. If permission issues, run:
   ```bash
   chmod +x node_modules/.bin/*
   ```

### Backend connection errors in frontend

1. Verify backend is running:
   ```bash
   curl http://127.0.0.1:8010/health
   ```

2. Check `VITE_API_BASE_URL` environment variable is set correctly

3. Check browser console for CORS errors (backend should allow all origins in development)

## Next Steps

1. **Get API Keys:**
   - Cesium Ion: https://cesium.com/ion/ (free tier available)
   - OpenCage: https://opencagedata.com/ (free tier: 2,500 requests/day)
   - OpenWeather: https://openweathermap.org/ (optional)

2. **Test the Application:**
   - Open http://localhost:3001 in your browser
   - Test geocoding by searching for a location
   - Click on the globe to get renewable energy predictions
   - Check backend API docs at http://127.0.0.1:8010/docs

3. **Development:**
   - Backend auto-reloads on file changes (if using `--reload` flag)
   - Frontend hot-reloads automatically via Vite
   - Check browser console and terminal for errors

## Summary

✅ **Backend:** Fixed virtual environment, updated CatBoost version, installed all dependencies, running on port 8010

✅ **Frontend:** Fixed binary permissions, installed dependencies, running on port 3001, connected to backend

✅ **Project Status:** Fully operational and ready for development

---

**Last Updated:** January 2025
**Project:** TerraWatt AI - Geospatial Renewable Energy Intelligence Platform

