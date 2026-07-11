import { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar/Sidebar';
import Feed from './pages/Feed/Feed';
import Profile from './pages/Profile/Profile';
import Explore from './pages/Explore/Explore';
import PostDetail from './pages/PostDetail/PostDetail';
import Settings from './pages/Settings/Settings';
import './Layout.css';

const App = () => {
  const [feedKey, setFeedKey] = useState(0);

  // Inicializar configuraciones visuales (Sección 2)
  useEffect(() => {
    // 1. Tema visual
    const savedTheme = localStorage.getItem('break_theme') || 'dark';
    document.body.className = savedTheme === 'dark' ? '' : `theme-${savedTheme}`;

    // 2. Ajuste de distribución
    const savedLayout = localStorage.getItem('break_layout') || 'wide';
    if (savedLayout === 'compact') {
      document.body.classList.add('layout-compact');
    } else {
      document.body.classList.remove('layout-compact');
    }

    // 3. Zoom
    const savedZoom = localStorage.getItem('break_zoom') || '1.0';
    document.documentElement.style.setProperty('--zoom-factor', savedZoom);
  }, []);

  return (
    <div className="app-layout">
      <Sidebar onPostCreated={() => setFeedKey(k => k + 1)} />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Feed key={feedKey} />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/profile/:id" element={<Profile />} />
          <Route path="/post/:id" element={<PostDetail />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
};

export default App;
