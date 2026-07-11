import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { postsAPI, tagsAPI, getImageUrl } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import './Explore.css';

const HeartFilled = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="white"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>
);

const CommentFilled = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="white"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
);

const EyeFilled = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="white" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" fill="none"/>
    <circle cx="12" cy="12" r="3" fill="white"/>
  </svg>
);

const Explore = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();
  
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filtros
  const [selectedTags, setSelectedTags] = useState([]);
  const [sortBy, setSortBy] = useState('likes'); // 'likes', 'reciente', 'antiguo', 'comentado', 'visto'

  // Estados para Tags Aleatorios de la carga
  const [randomTags, setRandomTags] = useState([]);

  // Estados para Caja de Búsqueda encadenada
  const [showSearchBar, setShowSearchBar] = useState(false);
  const [chainedSearchText, setChainedSearchText] = useState('');
  const [warningMessage, setWarningMessage] = useState(null);

  // Función para mezclar aleatoriamente el array de tags
  const shuffleArray = (array) => {
    const newArr = [...array];
    for (let i = newArr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
    }
    return newArr;
  };

  // Cargar publicaciones y tags
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [postsRes, tagsRes] = await Promise.all([
          postsAPI.getAll(),
          tagsAPI.getAll()
        ]);
        setPosts(postsRes.data);

        // Mezclar aleatoriamente todos los tags y tomar solo 10
        const randomized = shuffleArray(tagsRes.data).slice(0, 10);
        setRandomTags(randomized);

        // Inicializar tag de filtro desde la URL query param (?tag=Fitness)
        const urlTag = searchParams.get('tag');
        if (urlTag) {
          setSelectedTags([urlTag.toLowerCase()]);
          setChainedSearchText(urlTag);
        }
      } catch (err) {
        showToast('Error al cargar la grilla de explorar.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [searchParams, showToast]);

  // Manejar cambio en la entrada de búsqueda de tags encadenados (con comas)
  const handleChainedSearchChange = (e) => {
    const val = e.target.value;
    
    // Contar cuántos tags reales se han escrito (delimitados por comas)
    const tokens = val.split(',').map(t => t.trim()).filter(Boolean);

    if (tokens.length > 5) {
      setWarningMessage('Máximo de tags permitido alcanzado');
      // Truncar a los primeros 5 tokens
      const cleanVal = val.split(',').slice(0, 5).join(', ');
      setChainedSearchText(cleanVal);
      setSelectedTags(tokens.slice(0, 5).map(t => t.toLowerCase()));
    } else {
      setWarningMessage(null);
      setChainedSearchText(val);
      setSelectedTags(tokens.map(t => t.toLowerCase()));
    }
  };

  // Manejar click en chip de tags aleatorios
  const handleTagClick = (tagName) => {
    const tagLower = tagName.toLowerCase();
    let newTags;
    
    if (selectedTags.includes(tagLower)) {
      newTags = selectedTags.filter(t => t !== tagLower);
      setSelectedTags(newTags);
      setChainedSearchText(newTags.join(', '));
      
      // Limpiar query param de la URL si deseleccionamos todos o el inicial
      const newParams = new URLSearchParams(searchParams);
      newParams.delete('tag');
      setSearchParams(newParams);
    } else {
      if (selectedTags.length >= 5) {
        setWarningMessage('Máximo de tags permitido alcanzado');
        showToast('Podés acumular hasta un máximo de 5 tags de filtro.');
        return;
      }
      setWarningMessage(null);
      newTags = [...selectedTags, tagLower];
      setSelectedTags(newTags);
      setChainedSearchText(newTags.join(', '));
    }
  };

  // Limpiar todos los filtros de tags
  const clearTagFilters = () => {
    setSelectedTags([]);
    setChainedSearchText('');
    setWarningMessage(null);
    const newParams = new URLSearchParams(searchParams);
    newParams.delete('tag');
    setSearchParams(newParams);
  };

  // Filtrado de publicaciones (AND lógico estricto)
  const filteredPosts = posts.filter(post => {
    if (selectedTags.length === 0) return true;
    const postTagNames = post.tags?.map(t => t.name?.toLowerCase()) || [];
    return selectedTags.every(t => postTagNames.includes(t));
  });

  // Ordenamiento de publicaciones
  const sortedPosts = [...filteredPosts].sort((a, b) => {
    if (sortBy === 'likes') {
      return (b.likes?.length ?? 0) - (a.likes?.length ?? 0);
    }
    if (sortBy === 'reciente') {
      return new Date(b.createdAt) - new Date(a.createdAt);
    }
    if (sortBy === 'antiguo') {
      return new Date(a.createdAt) - new Date(b.createdAt);
    }
    if (sortBy === 'comentado') {
      return (b.Comments?.length ?? 0) - (a.Comments?.length ?? 0);
    }
    if (sortBy === 'visto') {
      return (b.views ?? 0) - (a.views ?? 0);
    }
    return 0;
  });

  return (
    <div className="explore-container">
      {/* PANEL DE FILTROS */}
      <div className="explore-filters-bar">
        
        {/* BUSCADOR DE TAGS ENCADENADOS (POP IT VERTICAL) */}
        <div className={`explore-search-tags-box ${showSearchBar ? 'open' : ''}`}>
          <div className="explore-search-input-wrap">
            <input
              type="text"
              placeholder="Escribí y encadená tags separados por comas (ej: tag1, tag2)..."
              value={chainedSearchText}
              onChange={handleChainedSearchChange}
              className="input-field"
            />
          </div>
          {warningMessage && (
            <div className="tag-warning-msg">
              ⚠️ {warningMessage}
            </div>
          )}
        </div>

        <div className="explore-filters-tags-section">
          <div className="explore-filters-tags-header">
            <span className="explore-filter-label">Filtrar por tags (Max 5):</span>
            {selectedTags.length > 0 && (
              <button className="explore-clear-btn" onClick={clearTagFilters}>
                Limpiar filtros ({selectedTags.length})
              </button>
            )}
          </div>
          <div className="explore-tags-scroll">
            {randomTags.map(tag => {
              const isActive = selectedTags.includes(tag.name.toLowerCase());
              return (
                <button
                  key={tag._id}
                  type="button"
                  className={`explore-tag-chip ${isActive ? 'active' : ''}`}
                  onClick={() => handleTagClick(tag.name)}
                >
                  #{tag.name}
                  {isActive && <span className="explore-tag-chip-close">×</span>}
                </button>
              );
            })}

            {/* Chip de "+" para abrir la barra de búsqueda */}
            <button
              type="button"
              className={`explore-tag-chip add-tag-btn ${showSearchBar ? 'active' : ''}`}
              onClick={() => setShowSearchBar(prev => !prev)}
              style={{ fontWeight: 'bold', fontSize: '1rem', padding: '2px 12px' }}
              title="Encadenar tags manuales"
            >
              +
            </button>

            {randomTags.length === 0 && (
              <span className="text-muted text-xs">No hay tags disponibles en el sistema.</span>
            )}
          </div>
        </div>

        <div className="explore-filters-sort-section">
          <label htmlFor="exploreSort" className="explore-filter-label">Ordenar por:</label>
          <select
            id="exploreSort"
            className="explore-sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="likes">Más likes (Predeterminado)</option>
            <option value="reciente">Más reciente</option>
            <option value="antiguo">Más antiguo</option>
            <option value="comentado">Más comentado</option>
            <option value="visto">Más visto (Visitas)</option>
          </select>
        </div>
      </div>

      <div className="divider" style={{ margin: '0 0 24px 0' }} />

      {/* RESULTADOS DE LA GRILLA */}
      {loading ? (
        <div className="explore-grid">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className={`skeleton explore-cell ${i % 5 === 0 ? 'large' : ''}`} />
          ))}
        </div>
      ) : sortedPosts.length === 0 ? (
        <div className="explore-empty-state">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="10"/>
            <line x1="8" y1="12" x2="16" y2="12"/>
          </svg>
          <p className="explore-empty-title">Sin resultados</p>
          <p className="explore-empty-subtitle">
            No se encontraron publicaciones que coincidan con la combinación de filtros seleccionada.
          </p>
          <button className="btn-secondary" onClick={clearTagFilters}>
            Limpiar filtros de tags
          </button>
        </div>
      ) : (
        <div className="explore-grid">
          {sortedPosts.map((post, idx) => {
            const img = post.PostImages?.[0];
            const isLarge = idx % 5 === 0;
            return (
              <Link key={post._id} to={`/post/${post._id}`} className={`explore-cell ${isLarge ? 'large' : ''}`}>
                {img ? (
                  <img src={getImageUrl(img.url)} alt="Explorar" loading="lazy" />
                ) : (
                  <div className="explore-placeholder">
                    <span>{post.userId?.nickName?.[0]?.toUpperCase()}</span>
                  </div>
                )}
                <div className="explore-overlay">
                  <span><HeartFilled /> {post.likes?.length ?? 0}</span>
                  <span><CommentFilled /> {post.Comments?.length ?? 0}</span>
                  <span><EyeFilled /> {post.views ?? 0}</span>
                  {post.PostImages?.length > 1 && (
                    <span className="explore-overlay-images-count" style={{ display: 'inline-flex', alignItems: 'center' }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" style={{ marginRight: '4px' }}>
                        <rect x="3" y="3" width="18" height="18" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
                        <rect x="7" y="7" width="10" height="10" rx="1" fill="currentColor" />
                      </svg>
                      +{post.PostImages.length}
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Explore;
