import { useState } from 'react';
import LandingPage from './components/LandingPage';
import App from './App';

export default function AppWrapper() {
  const [showLanding, setShowLanding] = useState(true);

  if (showLanding) {
    return <LandingPage onEnter={() => setShowLanding(false)} />;
  }

  return <App />;
}

