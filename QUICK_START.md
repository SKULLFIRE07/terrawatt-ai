# Quick Start Guide - TerraWatt AI

## 🚀 Quick Commands

### Start Backend
```bash
cd backend
source venv/bin/activate
python -m uvicorn app.main:app --host 127.0.0.1 --port 8010
```
**Backend URL:** http://127.0.0.1:8010

### Start Frontend
```bash
cd /home/aryan-budukh/Desktop/Globathon
VITE_API_BASE_URL=http://127.0.0.1:8010 npm run dev
```
**Frontend URL:** http://localhost:3001 (or next available port)

## 📋 What Was Fixed

1. ✅ Recreated backend virtual environment (was broken)
2. ✅ Updated CatBoost from 1.2.2 → 1.2.7 (Python 3.12 compatibility)
3. ✅ Installed all backend dependencies
4. ✅ Fixed frontend binary permissions
5. ✅ Configured backend to run on port 8010
6. ✅ Configured frontend to connect to backend on port 8010

## 🔗 Important URLs

- **Frontend:** http://localhost:3001
- **Backend API:** http://127.0.0.1:8010
- **API Docs:** http://127.0.0.1:8010/docs
- **Health Check:** http://127.0.0.1:8010/health

## ⚙️ Environment Variables

Set these before starting frontend (or create `.env` file):

```bash
export VITE_CESIUM_ION_TOKEN=your_token
export VITE_OPENCAGE_API_KEY=your_key
export VITE_OPENWEATHER_API_KEY=your_key
export VITE_API_BASE_URL=http://127.0.0.1:8010
```

## 📝 Current Status

- ✅ Backend: Running on port 8010
- ✅ Frontend: Running on port 3001
- ✅ Dependencies: All installed
- ✅ Connection: Frontend → Backend configured

For detailed information, see `SETUP_AND_FIXES.md`

