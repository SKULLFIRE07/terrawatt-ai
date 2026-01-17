# TerraWatt AI Backend

FastAPI backend for TerraWatt AI - Renewable Energy Recommender.

## Quick Start

### Option 1: Using npm script (from project root)
```bash
npm run dev:backend
```

### Option 2: Direct Python command
```bash
cd backend
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

### Option 3: Using batch script (Windows)
```bash
cd backend
start_backend.bat
```

### Option 4: Using shell script (Linux/Mac)
```bash
cd backend
chmod +x start_backend.sh
./start_backend.sh
```

## API Endpoints

- **Health Check**: `GET http://127.0.0.1:8000/health`
- **Root**: `GET http://127.0.0.1:8000/`
- **Geocode**: `POST http://127.0.0.1:8000/api/geocode`
- **Search Locations**: `GET http://127.0.0.1:8000/api/geocode/search?q={query}`
- **Reverse Geocode**: `GET http://127.0.0.1:8000/api/geocode/reverse?lat={lat}&lon={lon}`
- **Predict**: `POST http://127.0.0.1:8000/api/predict`

## API Documentation

Once the server is running, visit:
- **Swagger UI**: http://127.0.0.1:8000/docs
- **ReDoc**: http://127.0.0.1:8000/redoc

## Troubleshooting

### Port Already in Use
If port 8000 is already in use, change it:
```bash
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8001
```

### Import Errors
Make sure you're running from the `backend` directory or have the backend directory in your Python path.

### CORS Issues
The backend is configured to allow requests from:
- http://localhost:5173 (Vite default)
- http://localhost:3000
- http://127.0.0.1:5173
- http://127.0.0.1:3000

If your frontend runs on a different port, update `backend/app/main.py` CORS settings.

