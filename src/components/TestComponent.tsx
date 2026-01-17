// Simple test component to verify React is working
export default function TestComponent() {
  return (
    <div style={{ padding: '20px', background: '#1a1a1a', color: 'white', minHeight: '100vh' }}>
      <h1>React is working!</h1>
      <p>If you see this, React is rendering correctly.</p>
      <p>Environment variables check:</p>
      <ul>
        <li>Cesium Token: {import.meta.env.VITE_CESIUM_ION_TOKEN ? '✅ Set' : '❌ Missing'}</li>
        <li>OpenCage Key: {import.meta.env.VITE_OPENCAGE_API_KEY ? '✅ Set' : '❌ Missing'}</li>
        <li>OpenWeather Key: {import.meta.env.VITE_OPENWEATHER_API_KEY ? '✅ Set' : '❌ Missing'}</li>
      </ul>
    </div>
  );
}

