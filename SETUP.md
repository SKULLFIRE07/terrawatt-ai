# 🚀 TerraWatt AI - Complete Setup Guide

## Prerequisites

Before starting, ensure you have:
- **Node.js** 18.0 or higher ([Download](https://nodejs.org/))
- **npm** or **yarn** or **pnpm** package manager
- A modern web browser (Chrome, Firefox, Edge, Safari)
- Git (optional, for version control)

## Step-by-Step Installation

### 1. Install Dependencies

```bash
# Using npm
npm install

# Using yarn
yarn install

# Using pnpm
pnpm install
```

### 2. Get API Keys

#### Cesium Ion Token (Required)
1. Go to [cesium.com/ion](https://cesium.com/ion/)
2. Sign up for a free account
3. Navigate to "Access Tokens" in your dashboard
4. Copy your default token

#### OpenCage Geocoding API Key (Required)
1. Visit [opencagedata.com](https://opencagedata.com/)
2. Sign up for a free account (2,500 requests/day)
3. Go to "API Keys" section
4. Copy your API key

#### OpenWeather API Key (Optional)
1. Visit [openweathermap.org](https://openweathermap.org/)
2. Sign up for a free account
3. Navigate to "API keys" tab
4. Copy your API key

### 3. Configure Environment Variables

Create a `.env` file in the root directory:

```bash
# Copy the example file
cp .env.example .env
```

Edit `.env` and add your keys:

```env
VITE_CESIUM_ION_TOKEN=your_cesium_token_here
VITE_OPENCAGE_API_KEY=your_opencage_key_here
VITE_OPENWEATHER_API_KEY=your_openweather_key_here
```

**Important**: Never commit your `.env` file to version control!

### 4. Run the Development Server

```bash
npm run dev
```

The application will start at `http://localhost:3000`

### 5. Build for Production

```bash
npm run build
```

The production build will be in the `dist/` directory.

## Troubleshooting

### Cesium Errors

**Issue**: Cesium viewer not loading
- **Solution**: Ensure `VITE_CESIUM_ION_TOKEN` is set correctly
- Check browser console for token errors
- Verify token is active in Cesium Ion dashboard

### API Errors

**Issue**: Geocoding not working
- **Solution**: Check `VITE_OPENCAGE_API_KEY` is set
- Verify API key is valid and has remaining quota
- Check network tab for API errors

**Issue**: Weather data not loading
- **Solution**: Open-Meteo doesn't require a key but is rate-limited
- If using OpenWeather, verify `VITE_OPENWEATHER_API_KEY` is set
- Check API response in browser network tab

### Build Errors

**Issue**: TypeScript errors
- **Solution**: Run `npm run lint` to see specific errors
- Ensure all dependencies are installed: `npm install`
- Check Node.js version: `node --version` (should be 18+)

**Issue**: Module not found errors
- **Solution**: Delete `node_modules` and reinstall:
  ```bash
  rm -rf node_modules package-lock.json
  npm install
  ```

### Performance Issues

**Issue**: Slow rendering
- **Solution**: Reduce number of active layers
- Lower deck.gl layer resolution
- Check browser GPU acceleration is enabled
- Close other heavy applications

### Browser Compatibility

**Issue**: Features not working in certain browsers
- **Solution**: Use Chrome, Firefox, or Edge (latest versions)
- Enable WebGL in browser settings
- Check browser console for errors

## Development Tips

### Hot Module Replacement
The dev server supports HMR - changes will auto-reload in the browser.

### Debugging
- Use React DevTools browser extension
- Check browser console for errors
- Use Cesium Inspector (built into viewer)
- Enable deck.gl debug mode in component

### Code Structure
- Components: `src/components/`
- Hooks: `src/hooks/`
- Types: `src/types/`
- Utils: `src/utils/`
- Store: `src/store/`

### Adding New Features
1. Create component in `src/components/`
2. Add types to `src/types/index.ts`
3. Create hooks for data fetching in `src/hooks/`
4. Import and use in `App.tsx`

## Testing the Application

### Basic Functionality Test

1. **Search Test**
   - Type a location in search bar
   - Verify results appear
   - Click a result and verify camera flies to location

2. **Layer Toggle Test**
   - Toggle each layer on/off
   - Verify layers appear/disappear on globe
   - Check performance with multiple layers

3. **Click Interaction Test**
   - Click anywhere on the globe
   - Verify marker appears
   - Check sidebar shows location details
   - Verify AI recommendation appears

4. **Time Slider Test**
   - Move time slider
   - Verify date updates
   - Test play/pause functionality

5. **Data Upload Test**
   - Open Kepler.gl panel
   - Upload a CSV or GeoJSON file
   - Verify data appears on globe

### Sample Data Files

Create test files in `public/sample-data/`:

**sample-locations.csv**:
```csv
latitude,longitude,name,potential
37.7749,-122.4194,San Francisco,0.85
40.7128,-74.0060,New York,0.72
51.5074,-0.1278,London,0.65
```

**sample-sites.geojson**:
```json
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "geometry": {
        "type": "Point",
        "coordinates": [-122.4194, 37.7749]
      },
      "properties": {
        "name": "Solar Site 1",
        "capacity": "100MW"
      }
    }
  ]
}
```

## Production Deployment

### Vercel Deployment

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-repo-url>
   git push -u origin main
   ```

2. **Deploy on Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - Add environment variables:
     - `VITE_CESIUM_ION_TOKEN`
     - `VITE_OPENCAGE_API_KEY`
     - `VITE_OPENWEATHER_API_KEY`
   - Click "Deploy"

3. **Verify Deployment**
   - Check build logs for errors
   - Test the deployed application
   - Verify API keys are working

### Netlify Deployment

1. **Build Command**: `npm run build`
2. **Publish Directory**: `dist`
3. **Environment Variables**: Add same as Vercel
4. **Deploy**: Connect GitHub repo and deploy

### Docker Deployment

Create `Dockerfile`:
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "preview"]
```

Build and run:
```bash
docker build -t terrawatt-ai .
docker run -p 3000:3000 terrawatt-ai
```

## Next Steps

- Read `README.md` for feature overview
- Check `PROJECT_IDEAS.md` for enhancement ideas
- Explore the codebase structure
- Customize for your use case
- Add your own data sources

## Support

For issues or questions:
- Check GitHub Issues
- Review documentation
- Check API provider status pages
- Verify environment variables

---

**Happy coding! 🌍⚡**

