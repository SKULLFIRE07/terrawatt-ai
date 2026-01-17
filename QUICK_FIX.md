# Quick Fix: "Failed to fetch" Error

## The Problem
"Failed to fetch" means the frontend cannot connect to the backend.

## Solution

### Step 1: Make sure backend is running
```bash
npm run dev:backend
```

You should see:
```
INFO:     Uvicorn running on http://127.0.0.1:8000
```

### Step 2: Test backend in browser
Open browser and go to: `http://127.0.0.1:8000/health`

Should show: `{"status":"healthy"}`

### Step 3: Test in browser console
1. Open your app
2. Press F12 (open console)
3. Type: `testBackendAPI()`
4. Check results

### Step 4: Check API URL
In browser console, look for:
```
🌐 API Configuration: { API_BASE_URL: "http://127.0.0.1:8000" }
```

If it shows a different URL, that's the problem!

### Step 5: Fix API URL (if needed)
Create/update `.env.local`:
```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Then restart frontend: `npm run dev`

## Common Issues

### Backend not running
**Fix:** Start it with `npm run dev:backend`

### Wrong port
**Fix:** Check what port backend is actually running on, update `.env.local`

### CORS error
**Fix:** Backend should allow all origins now. Restart backend.

### Firewall blocking
**Fix:** Check Windows Firewall isn't blocking port 8000

## Test Commands

Test backend health:
```powershell
Invoke-RestMethod -Uri "http://127.0.0.1:8000/health"
```

Test geocode endpoint:
```powershell
$body = @{query="New York"} | ConvertTo-Json
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/geocode" -Method POST -Body $body -ContentType "application/json"
```

