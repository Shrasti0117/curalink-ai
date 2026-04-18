import { useEffect, useState } from 'react';
import Layout from './components/Layout';
import LandingPage from './components/LandingPage';
import Loader from './components/Loader';

function App() {
  const [isAppLoading, setIsAppLoading] = useState(true);
  const [hasStarted, setHasStarted] = useState(false);
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('app-theme');
    return savedTheme === 'dark' ? 'dark' : 'light';
  });

  useEffect(() => {
    localStorage.setItem('app-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((currentTheme) => (currentTheme === 'light' ? 'dark' : 'light'));
  };

  if (isAppLoading) {
    return <Loader onFinish={() => setIsAppLoading(false)} />;
  }

  if (hasStarted) {
    return <Layout onBack={() => setHasStarted(false)} theme={theme} onToggleTheme={toggleTheme} />;
  }

  return <LandingPage onStart={() => setHasStarted(true)} theme={theme} onToggleTheme={toggleTheme} />;
}

export default App;
