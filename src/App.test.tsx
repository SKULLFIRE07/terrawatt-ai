// Temporary test component to verify React is working
import { useState } from 'react';

export default function TestApp() {
  const [count, setCount] = useState(0);
  
  return (
    <div style={{ 
      padding: '40px', 
      background: '#1a1a1a', 
      color: 'white', 
      minHeight: '100vh',
      fontFamily: 'Arial, sans-serif'
    }}>
      <h1 style={{ fontSize: '32px', marginBottom: '20px' }}>✅ React is Working!</h1>
      <p style={{ fontSize: '18px', marginBottom: '30px' }}>
        If you can see this, React is rendering correctly.
      </p>
      
      <div style={{ marginBottom: '30px' }}>
        <button 
          onClick={() => setCount(count + 1)}
          style={{
            padding: '10px 20px',
            fontSize: '16px',
            background: '#0ea5e9',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          Click me: {count}
        </button>
      </div>
      
      <div style={{ background: '#2a2a2a', padding: '20px', borderRadius: '5px' }}>
        <h2 style={{ marginBottom: '10px' }}>Environment Check:</h2>
        <ul style={{ listStyle: 'none', padding: 0 }}>
          <li style={{ margin: '5px 0' }}>
            Cesium Token: {import.meta.env.VITE_CESIUM_ION_TOKEN ? '✅ Set' : '❌ Missing'}
          </li>
          <li style={{ margin: '5px 0' }}>
            OpenCage Key: {import.meta.env.VITE_OPENCAGE_API_KEY ? '✅ Set' : '❌ Missing'}
          </li>
          <li style={{ margin: '5px 0' }}>
            OpenWeather Key: {import.meta.env.VITE_OPENWEATHER_API_KEY ? '✅ Set' : '❌ Missing'}
          </li>
        </ul>
      </div>
      
      <div style={{ marginTop: '30px', padding: '20px', background: '#2a2a2a', borderRadius: '5px' }}>
        <p style={{ color: '#94a3b8' }}>
          Check the browser console (F12) for any errors.
        </p>
      </div>
    </div>
  );
}

