# 🗺️ Map My India API Setup Guide

## Step-by-Step Instructions to Get API Key

### Step 1: Visit Map My India Developer Portal
1. Go to: **https://developer.mappls.com/**
2. Click on **"Sign Up"** or **"Login"** if you already have an account

### Step 2: Create Account (If New User)
1. Click **"Sign Up"** button
2. Fill in the registration form:
   - Email address
   - Password
   - Company/Organization name
   - Phone number
   - Country (select India)
3. Accept terms and conditions
4. Click **"Create Account"**
5. Verify your email address (check inbox for verification link)

### Step 3: Login to Dashboard
1. Go to: **https://developer.mappls.com/**
2. Enter your email and password
3. Click **"Login"**

### Step 4: Get Your API Key
1. After login, you'll be redirected to the **Dashboard**
2. Look for **"API Keys"** or **"Keys"** section in the sidebar
3. Click on **"API Keys"** or **"Get Your Key"**
4. You'll see your **API Key** (also called **Client ID** or **Rest API Key**)
   - It looks like: `xxxxxxxxxxxxxxxxxxxxxxxxxxxxx`
   - Usually 30-40 characters long

### Step 5: Copy Your API Key
1. Click the **"Copy"** button next to your API key
2. Or manually select and copy the entire key

### Step 6: Add API Key to Your Project
1. Open your project folder
2. Create or open `.env.local` file in the root directory
3. Add this line:
   ```
   VITE_MAPMYINDIA_API_KEY=your_api_key_here
   ```
4. Replace `your_api_key_here` with your actual API key
5. Save the file

### Step 7: Restart Development Server
1. Stop your current dev server (Ctrl+C)
2. Start it again:
   ```bash
   npm run dev
   ```
3. The API key will now be loaded

### Step 8: Verify API Key is Working
1. Open your application in the browser
2. Open browser console (F12)
3. Look for logs starting with `🔑 Map My India API Key check:`
4. You should see `hasKey: true` if the key is detected

---

## Alternative: Direct Link to Get API Key

**Direct Link:** https://developer.mappls.com/telematics/get-your-key/

1. Click the link above
2. Login or Sign Up
3. Follow the steps to get your API key

---

## Important Notes

### Free Tier
- Map My India offers a **free tier** with limited requests
- Perfect for development and testing
- Check their pricing page for limits

### API Key Security
- **Never commit** `.env.local` to Git
- The file is already in `.gitignore` for security
- Keep your API key private

### API Key Format
- Usually starts with letters/numbers
- No spaces or special characters (except dashes/underscores)
- Example: `abc123def456ghi789jkl012mno345pqr678`

### Support
If you face any issues:
- **Email:** apisupport@mapmyindia.com
- **Phone:** +91-9999-333-223
- **Documentation:** https://www.mapmyindia.com/api/

---

## Troubleshooting

### Issue: Can't find API Key section
**Solution:** 
- Make sure you're logged in
- Check if your account is verified
- Try accessing: https://developer.mappls.com/telematics/get-your-key/

### Issue: API Key not working
**Solution:**
- Verify the key is correct (no extra spaces)
- Make sure you restarted the dev server
- Check browser console for errors
- Verify the key is active in your dashboard

### Issue: Account verification pending
**Solution:**
- Check your email inbox
- Click the verification link
- If not received, check spam folder
- Request new verification email from dashboard

---

## Quick Checklist

- [ ] Created Map My India account
- [ ] Verified email address
- [ ] Logged into developer dashboard
- [ ] Copied API key
- [ ] Added to `.env.local` file
- [ ] Restarted dev server
- [ ] Verified in browser console

---

## Example `.env.local` File

```env
# Map My India API Key
VITE_MAPMYINDIA_API_KEY=your_actual_api_key_here

# Other API keys (if you have them)
VITE_CESIUM_ION_TOKEN=your_cesium_token
VITE_OPENWEATHER_API_KEY=your_openweather_key
```

**Remember:** Replace `your_actual_api_key_here` with your real API key!

---

## Need Help?

If you're stuck, check:
1. Browser console (F12) for error messages
2. Map My India documentation: https://www.mapmyindia.com/api/
3. Contact Map My India support: apisupport@mapmyindia.com

