import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { usersAPI, getImageUrl } from '../../services/api';
import './SearchDrawer.css';

const CloseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

const SearchDrawer = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [allUsers, setAllUsers] = useState([]);
  const [results, setResults] = useState([]);
  const [recent, setRecent] = useState([]);
  const inputRef = useRef(null);

  // Cargar usuarios y recientes al abrir
  useEffect(() => {
    if (isOpen) {
      usersAPI.getAll().then(({ data }) => setAllUsers(data)).catch(() => {});
      const saved = localStorage.getItem('break_recent_searches');
      if (saved) setRecent(JSON.parse(saved));
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  // Filtrar en cliente (soporta buscar por Usuario o Nickname)
  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    const q = query.toLowerCase();
    setResults(allUsers.filter(u =>
      u.nickName.toLowerCase().includes(q) || 
      (u.displayName && u.displayName.toLowerCase().includes(q)) ||
      u.email?.toLowerCase().includes(q)
    ).slice(0, 10));
  }, [query, allUsers]);

  const handleSelectUser = (user) => {
    // Guardar en recientes
    const updated = [user, ...recent.filter(r => r._id !== user._id)].slice(0, 8);
    setRecent(updated);
    localStorage.setItem('break_recent_searches', JSON.stringify(updated));
    navigate(`/profile/${user._id}`);
    onClose();
    setQuery('');
  };

  const removeRecent = (id, e) => {
    e.stopPropagation();
    const updated = recent.filter(r => r._id !== id);
    setRecent(updated);
    localStorage.setItem('break_recent_searches', JSON.stringify(updated));
  };

  const clearAll = () => {
    setRecent([]);
    localStorage.removeItem('break_recent_searches');
  };

  const avatarInitial = (user) => (user.displayName || user.nickName)?.[0]?.toUpperCase() || '?';
  const showList = query.trim() ? results : recent;

  return (
    <div className={`search-drawer ${isOpen ? 'open' : ''}`}>
      <div className="search-drawer-header">
        <h2 className="search-drawer-title">Buscar</h2>
      </div>

      <div className="search-input-wrap">
        <svg className="search-input-icon" width="16" height="16" viewBox="0 0 24 24" fill="none">
          <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/>
          <path d="M21 21l-4.35-4.35" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
        </svg>
        <input
          ref={inputRef}
          className="search-input"
          type="text"
          placeholder="Buscar"
          value={query}
          onChange={e => setQuery(e.target.value)}
          id="search-input"
        />
        {query && (
          <button className="search-clear" onClick={() => setQuery('')}>
            <CloseIcon />
          </button>
        )}
      </div>

      <div className="divider" />

      <div className="search-results">
        {!query.trim() && recent.length > 0 && (
          <div className="search-section-header">
            <span>Recientes</span>
            <button className="text-accent text-sm font-semibold" onClick={clearAll}>Borrar todo</button>
          </div>
        )}

        {showList.length === 0 && query.trim() && (
          <p className="search-empty">No se encontraron resultados para "{query}"</p>
        )}

        {showList.map(user => (
          <div
            key={user._id}
            className="search-user-item"
            onClick={() => handleSelectUser(user)}
          >
            {user.avatar ? (
              <img 
                src={getImageUrl(user.avatar)} 
                alt="Avatar" 
                className="avatar" 
                style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover' }} 
              />
            ) : (
              <div className="avatar-fallback" style={{ width: 44, height: 44, fontSize: '1rem' }}>
                {avatarInitial(user)}
              </div>
            )}
            <div className="search-user-info">
              <span className="search-user-nick">{user.displayName || user.nickName}</span>
              {user.displayName && <span className="search-user-handle">@{user.nickName}</span>}
              <span className="search-user-meta">
                {user.followers?.length ?? 0} seguidores
              </span>
            </div>
            {!query.trim() && (
              <button
                className="search-remove-btn"
                onClick={(e) => removeRecent(user._id, e)}
              >
                <CloseIcon />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default SearchDrawer;
