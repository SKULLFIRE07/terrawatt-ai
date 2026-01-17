# Troubleshooting Guide - Search Not Working

## Quick Fixes

### 1. Restart Backend with New CORS Settings

The backend needs to be restarted to apply the CORS fix:

```bash
# Stop the current backend (Ctrl+C if running in terminal)
# Then restart:
npm run dev:backend
```

Or manually:
```bash
cd backend
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

### 2. Test Backend Directly

Open `test-backend.html` in your browser to test if the backend is accessible.

### 3. Test in Browser Console

1. Open your app in browser
2. Press F12 to open console
3. Type: `testBackendAPI()`
4. Check the results

### 4. Check Browser Console

When you type in the search box, you should see:
- `🌐 API Configuration:` - Shows the API URL
- `🔍 SearchBar: Searching for:` - When you type
- `🔍 useGeocoding: Calling searchLocations` - API call
- `📡 Response status:` - API response
- `✅ Search results:` - Successful results

### 5. Common Issues

#### Backend Not Running
**Symptoms:** Network errors, "Failed to fetch"
**Fix:** Start backend with `npm run dev:backend`

#### CORS Errors
**Symptoms:** CORS policy errors in console
**Fix:** Backend now allows all origins. Restart backend.

#### Wrong API URL
**Symptoms:** API calls going to wrong URL
**Fix:** Check console for `🌐 API Configuration:` - should show `http://127.0.0.1:8000`

#### Port Conflicts
**Symptoms:** Backend won't start, "port already in use"
**Fix:** 
```bash
# Find and kill process on port 8000
netstat -ano | findstr :8000
taskkill /PID <PID> /F
```

### 6. Verify Backend is Running

Test in PowerShell:
```powershell
Invoke-RestMethod -Uri "http://127.0.0.1:8000/health"
```

Should return: `{"status": "healthy"}`

### 7. Check Network Tab

1. Open browser DevTools (F12)
2. Go to Network tab
3. Type in search box
4. Look for request to `/api/geocode/search`
5. Check:
   - Status code (should be 200)
   - Response (should have results)
   - Request URL (should be `http://127.0.0.1:8000/api/geocode/search?q=...`)

## Still Not Working?

1. **Check backend logs** - Look at the terminal where backend is running
2. **Check browser console** - Look for errors (red text)
3. **Check Network tab** - See if requests are being made
4. **Try test-backend.html** - This tests the API directly without React

## Expected Behavior

When working correctly:
1. Type "New" in search box
2. After 300ms, dropdown appears
3. Shows list of locations matching "New"
4. Click a location to select it
5. Map flies to that location

