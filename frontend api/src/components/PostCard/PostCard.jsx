import { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { postsAPI, commentsAPI, getImageUrl } from '../../services/api';
import PostMenuModal from './PostMenuModal';
import './PostCard.css';

const HeartIcon = ({ filled }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    {filled
      ? <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" fill="var(--danger-color)" stroke="var(--danger-color)" strokeWidth="2"/>
      : <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    }
  </svg>
);

const CommentIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const MoreIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="5" r="1.5" fill="currentColor"/>
    <circle cx="12" cy="12" r="1.5" fill="currentColor"/>
    <circle cx="12" cy="19" r="1.5" fill="currentColor"/>
  </svg>
);

const ChevronLeft = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

const ChevronRight = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

const timeAgo = (date) => {
  const seconds = Math.floor((Date.now() - new Date(date)) / 1000);
  if (seconds < 60) return 'ahora';
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} h`;
  if (seconds < 2592000) return `${Math.floor(seconds / 86400)} d`;
  return `${Math.floor(seconds / 2592000)} sem`;
};

const parseDescription = (text, tags) => {
  if (!text) return null;
  const parts = text.split(/(#\w+)/g);
  return parts.map((part, i) =>
    part.startsWith('#')
      ? <span key={i} className="post-tag-link">{part}</span>
      : part
  );
};

const PostCard = ({ post, onUpdate, onDeleteSuccess, isDetail }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [liked, setLiked] = useState(post.hasLiked || false);
  const [likesCount, setLikesCount] = useState(post.likes?.length ?? 0);
  const [comments, setComments] = useState(post.Comments || []);
  const [commentText, setCommentText] = useState('');
  const [showAllComments, setShowAllComments] = useState(false);
  const [imgIndex, setImgIndex] = useState(0);
  const [likeAnimating, setLikeAnimating] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showCommentForm, setShowCommentForm] = useState(false);
  const [pulseForm, setPulseForm] = useState(false);
  const commentInputRef = useRef(null);

  const images = post.PostImages || [];
  const author = post.userId;
  const userId = user?._id || user?.id;

  const handleLike = async () => {
    const newLiked = !liked;
    setLiked(newLiked);
    setLikesCount(c => newLiked ? c + 1 : c - 1);
    setLikeAnimating(true);
    setTimeout(() => setLikeAnimating(false), 600);
    try {
      if (newLiked) await postsAPI.like(post._id);
      else await postsAPI.unlike(post._id);
    } catch {
      setLiked(!newLiked);
      setLikesCount(c => newLiked ? c - 1 : c + 1);
    }
  };

  const handleDoubleClick = () => {
    if (!liked) handleLike();
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      const { data } = await commentsAPI.create({
        content: commentText.trim(),
        userId,
        postId: post._id,
        parentId: null
      });

      if (onUpdate) {
        await onUpdate();
      } else {
        data.userId = { _id: userId, nickName: user?.nickName, displayName: user?.displayName };
        setComments(prev => [...prev, data]);
      }

      setCommentText('');
      showToast('Comentario publicado');
    } catch {
      showToast('Error al comentar');
    }
  };

  const handleCommentBtnClick = () => {
    if (!showCommentForm) {
      setShowCommentForm(true);
      setTimeout(() => {
        setPulseForm(true);
        commentInputRef.current?.focus();
        setTimeout(() => setPulseForm(false), 500);
      }, 400); // Esperar que termine la animación de slide-down
    } else {
      setShowCommentForm(false);
    }
  };

  const handleTagClick = (tag) => {
    const tagName = tag.name || tag;
    navigate(`/explore?tag=${encodeURIComponent(tagName)}`);
  };

  const displayedComments = showAllComments ? comments : comments.slice(-2);

  const handleImageClick = (e) => {
    // Si no es el botón de carrusel y no está en la página de detalle, ir al detalle
    if (!isDetail && !e.target.closest('.carousel-btn') && !e.target.closest('.carousel-dot')) {
      navigate(`/post/${post._id}`);
    }
  };

  return (
    <article className="post-card">
      {/* Header */}
      <header className="post-header">
        <Link to={`/profile/${author?._id}`} className="post-author-link">
          {author?.avatar ? (
            <img 
              src={getImageUrl(author.avatar)} 
              alt="Avatar" 
              className="avatar" 
              style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover' }} 
            />
          ) : (
            <div className="avatar-fallback" style={{ width: 32, height: 32, fontSize: '0.8rem' }}>
              {(author?.displayName || author?.nickName)?.[0]?.toUpperCase() || '?'}
            </div>
          )}
          <span className="post-author-nick">{author?.displayName || author?.nickName}</span>
        </Link>
        <div className="post-header-right">
          <span className="post-time">{timeAgo(post.createdAt)}</span>
          <button className="post-more-btn" onClick={() => setMenuOpen(true)}>
            <MoreIcon />
          </button>
        </div>
      </header>

      {/* Imágenes con carrusel (condicionado por isDetail) */}
      {images.length > 0 && (
        <div 
          className={`post-media ${!isDetail ? 'clickable' : ''}`} 
          onDoubleClick={handleDoubleClick}
          onClick={handleImageClick}
          style={{ cursor: !isDetail ? 'pointer' : 'default' }}
        >
          {!isDetail ? (
            // Modo Feed/Inicio: solo primera imagen y globito de cantidad si tiene más de 1
            <>
              <img
                src={getImageUrl(images[0]?.url)}
                alt="Imagen de la publicación"
                className="post-carousel-slide"
                loading="lazy"
              />
              {images.length > 1 && (
                <div className="post-images-badge">
                  {images.length - 1}+
                </div>
              )}
            </>
          ) : (
            // Modo Detalle: carrusel completo con flechas tenues y dots
            <>
              <div
                className="post-carousel-track"
                style={{ transform: `translateX(-${imgIndex * 100}%)` }}
              >
                {images.map((img, idx) => (
                  <img
                    key={img._id || idx}
                    src={getImageUrl(img.url)}
                    alt={`Imagen ${idx + 1}`}
                    className="post-carousel-slide"
                    loading="lazy"
                  />
                ))}
              </div>
              {images.length > 1 && (
                <>
                  {imgIndex > 0 && (
                    <button 
                      className="carousel-btn carousel-btn-left" 
                      onClick={(e) => { e.stopPropagation(); setImgIndex(i => i - 1); }}
                    >
                      <ChevronLeft />
                    </button>
                  )}
                  {imgIndex < images.length - 1 && (
                    <button 
                      className="carousel-btn carousel-btn-right" 
                      onClick={(e) => { e.stopPropagation(); setImgIndex(i => i + 1); }}
                    >
                      <ChevronRight />
                    </button>
                  )}
                  <div className="carousel-dots">
                    {images.map((_, idx) => (
                      <button
                        key={idx}
                        className={`carousel-dot ${idx === imgIndex ? 'active' : ''}`}
                        onClick={(e) => { e.stopPropagation(); setImgIndex(idx); }}
                      />
                    ))}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      )}

      {/* Acciones */}
      <section className="post-actions">
        <div className="post-actions-left">
          <button 
            className={`post-action-btn like-btn ${liked ? 'liked' : ''} ${likeAnimating ? 'animating' : ''}`} 
            onClick={handleLike}
          >
            <HeartIcon filled={liked} />
          </button>
          <button className="post-action-btn" onClick={handleCommentBtnClick}>
            <CommentIcon />
          </button>
        </div>
      </section>

      {/* Likes */}
      {likesCount > 0 && (
        <div className="post-likes">
          {likesCount} {likesCount === 1 ? 'Me gusta' : 'Me gusta'}
        </div>
      )}

      {/* Descripción */}
      <div className="post-description">
        <Link to={`/profile/${author?._id}`} className="post-author-nick-desc">
          {author?.displayName || author?.nickName}
        </Link>{' '}
        {parseDescription(post.description, post.tags)}
      </div>

      {/* Tags (Siempre visibles en Feed y en vista Detallada) */}
      {post.tags?.length > 0 && (
        <div className="post-tags">
          {post.tags.map(tag => (
            <span 
              key={tag._id || tag} 
              className="post-tag-chip clickable"
              onClick={() => handleTagClick(tag)}
              style={{ cursor: 'pointer' }}
            >
              #{tag.name || tag}
            </span>
          ))}
        </div>
      )}

      {/* Comentarios y resumen (Siempre visibles en Feed y Detalle) */}
      <div className="post-feed-comments-section">
        {/* Resumen de quienes comentaron */}
        {(() => {
          const uniqueNames = [];
          comments.forEach(c => {
            const name = c.userId?.displayName || c.userId?.nickName;
            if (name && !uniqueNames.includes(name)) {
              uniqueNames.push(name);
            }
          });
          if (uniqueNames.length === 0) return null;
          const summaryText = uniqueNames.length <= 3 
            ? `${uniqueNames.join(', ')}` 
            : `${uniqueNames.slice(0, 3).join(', ')}...`;
          return (
            <div className="post-commenters-summary">
              {summaryText} comentaron en esta publicación!
            </div>
          );
        })()}

        {/* Solo los comentarios del propio usuario logueado */}
        {comments
          .filter(c => c.userId?._id === userId || c.userId?.id === userId)
          .map(c => (
            <div key={c._id} className="post-comment">
              <span className="post-comment-nick">
                {c.userId?.displayName || c.userId?.nickName || 'Yo'}
              </span>{' '}
              <span className="post-comment-text">{c.content}</span>
            </div>
          ))
        }
      </div>

      {/* Tiempo */}
      <span className="post-timestamp">{timeAgo(post.createdAt)}</span>

      {/* Agregar comentario (desplegable con animación) */}
      <div className={`post-comment-form-wrapper ${showCommentForm ? 'open' : ''}`}>
        <form className={`post-comment-form ${pulseForm ? 'pulse' : ''}`} onSubmit={handleCommentSubmit}>
          <input
            ref={commentInputRef}
            className="post-comment-input"
            type="text"
            placeholder="Agregá un comentario..."
            value={commentText}
            onChange={e => setCommentText(e.target.value)}
            maxLength={500}
          />
          {commentText.trim() && (
            <button type="submit" className="post-comment-submit">Publicar</button>
          )}
        </form>
      </div>

      {/* Post Menu Modal */}
      {menuOpen && (
        <PostMenuModal
          post={post}
          onClose={() => setMenuOpen(false)}
          onUpdate={onUpdate}
          onDeleteSuccess={onDeleteSuccess}
          onGoToPost={() => {
            setMenuOpen(false);
            navigate(`/post/${post._id}`);
          }}
        />
      )}
    </article>
  );
};

export default PostCard;
