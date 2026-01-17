# 🌍 TerraWatt AI - Geospatial Renewable Energy Intelligence Platform

A production-ready React application for advanced geospatial visualization, 3D Earth rendering, and AI-powered renewable energy recommendations.

## ✨ Features

### Core Capabilities
- **3D Earth Simulation** - Google Earth-like globe using CesiumJS with smooth camera controls
- **Live Satellite Imagery** - NASA GIBS MODIS true color imagery integration
- **GPU-Accelerated Visualizations** - deck.gl overlays for solar, wind, elevation, and NDVI layers
- **Kepler.gl Integration** - Upload and visualize CSV/GeoJSON data
- **AI Renewable Recommendations** - Intelligent analysis of solar, wind, hydro, biomass, and geothermal potential
- **Real-time Weather Data** - Open-Meteo and OpenWeather integration
- **Advanced Time Controls** - Historical data playback and future projections
- **Interactive Search** - OpenCage geocoding with smooth camera flyTo animations

### Advanced Features
- Weather animation layers
- Wind vector field visualization
- Elevation and slope analysis
- Multi-layer toggle system
- Responsive UI with TailwindCSS
- Time slider for temporal data exploration

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm/yarn/pnpm
- Cesium Ion account (free tier available)
- OpenCage API key (free tier available)
- OpenWeather API key (optional, for weather fallback)

### Installation

1. **Clone and install dependencies:**
```bash
git clone https://github.com/SKULLFIRE07/terrawatt-ai.git
cd terrawatt-ai
npm install
```

2. **Set up environment variables:**
```bash
cp .env.example .env
```

Edit `.env` and add your API keys:
```env
VITE_CESIUM_ION_TOKEN=your_cesium_token_here
VITE_OPENCAGE_API_KEY=your_opencage_key_here
VITE_OPENWEATHER_API_KEY=your_openweather_key_here  # Optional
```

3. **Get API Keys:**

- **Cesium Ion**: Sign up at [cesium.com/ion](https://cesium.com/ion/) (free tier available)
- **OpenCage**: Get key from [opencagedata.com](https://opencagedata.com/) (free tier: 2,500 requests/day)
- **OpenWeather**: Get key from [openweathermap.org](https://openweathermap.org/) (optional)

4. **Run development server:**
```bash
npm run dev
```

The app will open at `http://localhost:3000`

## 📁 Project Structure

```
terrawatt-ai/
├── src/
│   ├── components/          # React components
│   │   ├── EarthViewer.tsx  # Main Cesium 3D globe
│   │   ├── DeckOverlay.tsx  # deck.gl GPU layers
│   │   ├── SearchBar.tsx    # Location search
│   │   ├── LayerToggle.tsx  # Layer controls
│   │   ├── Sidebar.tsx      # Side panel
│   │   ├── LocationDetails.tsx # Location info
│   │   ├── KeplerPanel.tsx  # Data upload
│   │   ├── TimeSlider.tsx   # Time controls
│   │   └── WeatherAnimation.tsx # Weather effects
│   ├── hooks/               # Custom React hooks
│   │   ├── useCesiumCamera.ts
│   │   ├── useGeocoding.ts
│   │   ├── useWeatherData.ts
│   │   ├── useRenewableRecommendation.ts
│   │   ├── useElevationData.ts
│   │   ├── useNASAImagery.ts
│   │   ├── useSolarData.ts
│   │   └── useWindData.ts
│   ├── store/               # Redux store
│   │   └── keplerStore.ts
│   ├── types/               # TypeScript types
│   │   └── index.ts
│   ├── App.tsx              # Main app component
│   ├── main.tsx             # Entry point
│   └── index.css            # Global styles
├── public/                  # Static assets
├── package.json
├── vite.config.ts
├── tsconfig.json
└── tailwind.config.js
```

## 🎯 Usage Guide

### Basic Navigation
1. **Rotate**: Click and drag the globe
2. **Zoom**: Scroll wheel or pinch gesture
3. **Pan**: Right-click and drag (or middle mouse button)
4. **Search**: Type location in search bar and press Enter
5. **Click Location**: Click anywhere on Earth to get detailed analysis

### Layer Controls
- Toggle layers using the Layer Toggle panel
- **Satellite**: NASA GIBS MODIS imagery
- **Terrain**: 3D elevation data
- **Solar Potential**: Heatmap of solar energy potential
- **Wind Field**: Vector visualization of wind patterns
- **Elevation**: Height markers and slope data
- **NDVI**: Vegetation index overlay
- **Weather**: Real-time weather animation

### Data Upload
1. Click "Open Kepler.gl" button
2. Upload CSV or GeoJSON files
3. Data will be visualized on the globe
4. Use Kepler.gl UI for advanced styling

### AI Recommendations
- Click any location on Earth
- View renewable energy recommendation in sidebar
- See detailed reasoning and confidence scores
- Compare potential for different energy sources

## 🛠️ Development

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

### Linting
```bash
npm run lint
```

## 🚢 Deployment

### Vercel Deployment

1. **Push to GitHub:**
```bash
git add .
git commit -m "Initial commit"
git push origin main
```

2. **Deploy to Vercel:**
   - Go to [vercel.com](https://vercel.com)
   - Import your GitHub repository
   - Add environment variables in Vercel dashboard:
     - `VITE_CESIUM_ION_TOKEN`
     - `VITE_OPENCAGE_API_KEY`
     - `VITE_OPENWEATHER_API_KEY` (optional)
   - Deploy!

3. **Cesium Token Setup:**
   - Ensure your Cesium Ion token is set in Vercel environment variables
   - The token will be used client-side (safe for public repos)

### Other Platforms
- **Netlify**: Similar process, add env vars in Netlify dashboard
- **AWS Amplify**: Configure build settings and environment variables
- **Docker**: Create Dockerfile for containerized deployment

## 🔧 Configuration

### Customizing Layers
Edit `src/hooks/useSolarData.ts` and `src/hooks/useWindData.ts` to customize data sources.

### API Endpoints
All API integrations are in the `src/hooks/` directory. Modify as needed for your use case.

### Styling
TailwindCSS configuration is in `tailwind.config.js`. Customize colors and themes there.

## 📊 API Integrations

### Current Integrations
- **NASA GIBS**: Satellite imagery (no key required)
- **Open-Meteo**: Weather data (no key required, rate limited)
- **OpenWeather**: Weather fallback (API key required)
- **OpenCage**: Geocoding (API key required)
- **OpenTopography**: Elevation data (no key required)

### Adding New APIs
1. Create a new hook in `src/hooks/`
2. Add API key to `.env.example`
3. Use the hook in components

## 🎨 Additional Project Ideas & Enhancements

### 🌟 Advanced Features to Add

1. **Machine Learning Integration**
   - Train ML models on historical weather/renewable data
   - Predict future energy potential
   - Anomaly detection for unusual patterns

2. **Real-time Data Streams**
   - WebSocket connections for live satellite feeds
   - Real-time weather station data
   - Live energy production monitoring

3. **3D Models & Animations**
   - 3D wind turbines that rotate based on wind data
   - Solar panel arrays with sun tracking
   - Hydroelectric dam visualizations
   - Biomass facility models

4. **Advanced Analytics Dashboard**
   - Energy production forecasts
   - Cost-benefit analysis
   - ROI calculators
   - Carbon footprint reduction metrics

5. **Collaborative Features**
   - Share locations and analyses
   - Team annotations
   - Export reports (PDF, CSV, GeoJSON)
   - Bookmark favorite locations

6. **Mobile App**
   - React Native version
   - AR mode for on-site analysis
   - Offline map caching
   - GPS integration

7. **Blockchain Integration**
   - Tokenize renewable energy projects
   - Smart contracts for energy trading
   - NFT certificates for green energy

8. **VR/AR Support**
   - WebXR for VR exploration
   - AR overlay for mobile devices
   - Immersive data visualization

9. **Advanced Visualization**
   - Particle systems for wind
   - Heat diffusion for solar
   - Water flow simulation for hydro
   - Growth animation for biomass

10. **Data Sources Expansion**
    - Sentinel-2 high-res imagery
    - Landsat historical data
    - ASTER elevation data
    - MODIS fire detection
    - Ocean current data
    - Tidal energy potential

11. **AI Enhancements**
    - Computer vision for site analysis
    - Natural language queries ("Show me best solar sites in California")
    - Automated report generation
    - Predictive maintenance alerts

12. **Gamification**
    - Achievement system
    - Leaderboards for discoveries
    - Challenges and quests
    - Educational modules

13. **Integration with Energy Markets**
    - Real-time electricity prices
    - Grid connection feasibility
    - Regulatory compliance checker
    - Permitting requirements

14. **Community Features**
    - User-generated content
    - Discussion forums
    - Expert consultations
    - Project showcase

15. **Advanced Mapping**
    - Custom basemaps
    - Historical imagery slider
    - Before/after comparisons
    - Change detection

## 🤝 Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📝 License

MIT License - feel free to use for personal or commercial projects.

## 🙏 Acknowledgments

- CesiumJS for 3D globe rendering
- deck.gl for GPU-accelerated visualizations
- Kepler.gl for geospatial analytics
- NASA GIBS for satellite imagery
- All API providers for their services

## 📧 Support

For issues, questions, or feature requests, please open an issue on GitHub.

---

**Built with ❤️ for a sustainable future**

