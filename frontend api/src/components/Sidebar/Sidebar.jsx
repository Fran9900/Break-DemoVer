import { useState, useEffect, useRef } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import SearchDrawer from '../SearchDrawer/SearchDrawer';
import CreatePostModal from '../CreatePostModal/CreatePostModal';
import { getImageUrl } from '../../services/api';
import './Sidebar.css';

const HomeIcon = ({ filled }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    {filled
      ? <path d="M22 9.5L12 2 2 9.5V20a1 1 0 001 1h6.5v-6h5v6H21a1 1 0 001-1V9.5z" fill="currentColor"/>
      : <><path d="M3 9.5L12 2l9 7.5V20a1 1 0 01-1 1H15v-6H9v6H4a1 1 0 01-1-1V9.5z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></>
    }
  </svg>
);

const SearchIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/>
    <path d="M21 21l-4.35-4.35" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

const ExploreIcon = ({ filled }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    {filled
      ? <><circle cx="12" cy="12" r="10" fill="currentColor" opacity="0.15"/><path d="M12 2a10 10 0 100 20A10 10 0 0012 2zm3.5 6.5L10 13l-1.5 3.5 6.5-6.5zm0 0L8.5 10.5" stroke="currentColor" strokeWidth="2"/></>
      : <><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/><path d="M15.5 8.5l-3.5 7-3.5-7 7 3.5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/></>
    }
  </svg>
);

const CreateIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" strokeWidth="2"/>
    <path d="M12 8v8M8 12h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

const ProfileIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="2"/>
    <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

const MoreIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path d="M3 12h18M3 6h18M3 18h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

const LogoutIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    <polyline points="16 17 21 12 16 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <line x1="21" y1="12" x2="9" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

const SettingsIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <path d="M19.43 12.98c.04-.32.07-.64.07-.98s-.03-.66-.07-.98l2.11-1.65c.19-.15.24-.42.12-.64l-2-3.46c-.12-.22-.39-.3-.61-.22l-2.49 1c-.52-.4-1.08-.73-1.69-.98l-.38-2.65C14.46 2.18 14.25 2 14 2h-4c-.25 0-.46.18-.49.42l-.38 2.65c-.61.25-1.17.59-1.69.98l-2.49-1c-.23-.09-.49 0-.61.22l-2 3.46c-.13.22-.07.49.12.64l2.11 1.65c-.04.32-.07.65-.07.98s.03.66.07.98l-2.11 1.65c-.19.15-.24.42-.12.64l2 3.46c.12.22.39.3.61.22l2.49-1c.52.4 1.08.73 1.69.98l.38 2.65c.03.24.24.42.49.42h4c.25 0 .46-.18.49-.42l.38-2.65c.61-.25 1.17-.59 1.69-.98l2.49 1c.23.09.49 0 .61-.22l2-3.46c.12-.22.07-.49-.12-.64l-2.11-1.65zM12 15.5c-1.93 0-3.5-1.57-3.5-3.5s1.57-3.5 3.5-3.5 3.5 1.57 3.5 3.5-1.57 3.5-3.5 3.5z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const Sidebar = ({ onPostCreated }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreMenuRef = useRef(null);

  const [layoutCompact, setLayoutCompact] = useState(
    localStorage.getItem('break_layout') === 'compact'
  );

  // Escuchar cambios de distribución del Sidebar de manera reactiva
  useEffect(() => {
    const handleLayoutChange = () => {
      setLayoutCompact(localStorage.getItem('break_layout') === 'compact');
    };
    window.addEventListener('layoutChanged', handleLayoutChange);
    return () => window.removeEventListener('layoutChanged', handleLayoutChange);
  }, []);

  const isCompact = searchOpen || layoutCompact;

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  // Cerrar el menú "Más" si se cliquea fuera de él
  useEffect(() => {
    if (!moreOpen) return;
    const handleOutsideClick = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setMoreOpen(false);
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => {
      document.removeEventListener('click', handleOutsideClick);
    };
  }, [moreOpen]);

  const avatarInitial = (user?.displayName || user?.nickName)?.[0]?.toUpperCase() || '?';

  return (
    <>
      <aside className={`sidebar ${isCompact ? 'compact' : ''}`}>
        {/* Logo */}
        <div className="sidebar-logo">
          {!isCompact && <span className="sidebar-logo-text">Break!</span>}
          {isCompact && <span className="sidebar-logo-icon">B!</span>}
        </div>

        {/* Nav Items */}
        <nav className="sidebar-nav">
          <NavLink to="/" end className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
            onClick={() => setSearchOpen(false)}>
            {({ isActive }) => (<><HomeIcon filled={isActive} />{!isCompact && <span>Inicio</span>}</>)}
          </NavLink>

          <button
            className={`sidebar-item ${searchOpen ? 'active' : ''}`}
            onClick={() => setSearchOpen(p => !p)}
          >
            <SearchIcon />
            {!isCompact && <span>Buscar</span>}
          </button>

          <NavLink to="/explore" className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
            onClick={() => setSearchOpen(false)}>
            {({ isActive }) => (<><ExploreIcon filled={isActive} />{!isCompact && <span>Explorar</span>}</>)}
          </NavLink>

          <button className="sidebar-item" onClick={() => { setCreateOpen(true); setSearchOpen(false); }}>
            <CreateIcon />
            {!isCompact && <span>Crear</span>}
          </button>

          <NavLink to={`/profile/${user?._id || user?.id}`}
            className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
            onClick={() => setSearchOpen(false)}>
            {({ isActive }) => (
              <>
                <div className={`sidebar-avatar-wrapper ${isActive ? 'active' : ''}`}>
                  {user?.avatar ? (
                    <img 
                      src={getImageUrl(user.avatar)} 
                      alt="Avatar" 
                      className="avatar" 
                      style={{ width: 24, height: 24, borderRadius: '50%', objectFit: 'cover' }} 
                    />
                  ) : (
                    <div className="avatar-fallback" style={{ width: 24, height: 24, fontSize: '0.7rem' }}>
                      {avatarInitial}
                    </div>
                  )}
                </div>
                {!isCompact && <span>Perfil</span>}
              </>
            )}
          </NavLink>
        </nav>

        {/* Más / Logout */}
        <div className="sidebar-bottom">
          <div className="relative" ref={moreMenuRef}>
            <button className={`sidebar-item ${moreOpen ? 'active' : ''}`} onClick={() => setMoreOpen(p => !p)}>
              <MoreIcon />
              {!isCompact && <span>Más</span>}
            </button>
            {moreOpen && (
              <div className="sidebar-more-menu" onClick={() => setMoreOpen(false)}>
                <button className="sidebar-more-item" onClick={() => navigate('/settings')}>
                  <SettingsIcon /> Configuraciones
                </button>
                <button className="sidebar-more-item" onClick={handleLogout}>
                  <LogoutIcon /> Cerrar sesión
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Search Drawer */}
      <SearchDrawer isOpen={searchOpen} onClose={() => setSearchOpen(false)} />

      {/* Create Post Modal */}
      {createOpen && (
        <CreatePostModal
          onClose={() => setCreateOpen(false)}
          onPostCreated={() => { setCreateOpen(false); onPostCreated?.(); }}
        />
      )}
    </>
  );
};

export default Sidebar;
