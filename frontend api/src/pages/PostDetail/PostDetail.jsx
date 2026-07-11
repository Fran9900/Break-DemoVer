import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { postsAPI, commentsAPI, getImageUrl } from '../../services/api';
import PostCard from '../../components/PostCard/PostCard';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import './PostDetail.css';

const PostDetailSkeleton = () => (
  <div className="post-detail-skeleton">
    <div className="skeleton-header">
      <div className="skeleton skeleton-circle" style={{ width: 32, height: 32 }} />
      <div className="skeleton" style={{ width: 120, height: 14 }} />
    </div>
    <div className="skeleton" style={{ width: '100%', aspectRatio: '1/1' }} />
    <div className="skeleton-body">
      <div className="skeleton" style={{ width: '45%', height: 12 }} />
      <div className="skeleton" style={{ width: '85%', height: 12 }} />
    </div>
  </div>
);

const formatDetailedDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleString('es-AR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// COMPONENTE PANEL LATERAL DE ESTADÍSTICAS Y PRIVACIDAD (CON RESPUESTAS LOCALIZADAS EN LÍNEA)
const PostStatsPanel = ({ post, onCommentCreated }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const author = post.userId;
  const isAuthor = user?._id === author?._id || user?.id === author?._id;
  const userId = user?._id || user?.id;

  // Preferencias de privacidad del autor del post
  const showLikes = author?.showLikesPrivacy ?? true;
  const showViews = author?.showViewsPrivacy ?? true;
  const showComments = author?.showCommentsPrivacy ?? true;

  const likesList = post.likes || [];
  const viewersList = post.viewers || [];
  const commentsList = post.Comments || [];

  // Estados para respuestas localizadas (en línea)
  const [activeReplyId, setActiveReplyId] = useState(null); // id del comentario a responder
  const [replyText, setReplyText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Construcción del árbol jerárquico de comentarios (máximo 3 niveles)
  const level1Comments = commentsList.filter(c => !c.parentId);

  const getReplies = (parentId) => {
    return commentsList.filter(c => c.parentId === parentId);
  };

  const handleReplyClick = (commentId) => {
    setActiveReplyId(commentId);
    setReplyText('');
  };

  const handleInlineReplySubmit = async (e, parentId) => {
    e.preventDefault();
    if (!replyText.trim()) return;

    setSubmitting(true);
    try {
      await commentsAPI.create({
        content: replyText.trim(),
        userId,
        postId: post._id,
        parentId: parentId
      });

      setReplyText('');
      setActiveReplyId(null);
      showToast('Respuesta publicada');
      onCommentCreated?.(); // Refrescar los comentarios del post
    } catch (err) {
      showToast(err.response?.data?.message || 'Error al responder.');
    } finally {
      setSubmitting(false);
    }
  };

  // Renderizar un comentario con sus respuestas anidadas recursivamente
  const renderCommentTree = (comment, level = 1) => {
    const replies = getReplies(comment._id);
    const displayName = comment.userId?.displayName || comment.userId?.nickName || 'Usuario';
    const isOwner = comment.userId?._id === userId || comment.userId?.id === userId;
    const isReplyingThis = activeReplyId === comment._id;

    return (
      <div key={comment._id} className="detailed-comment-wrapper">
        <div 
          className={`detailed-comment-item level-${level}`}
          style={{ marginLeft: `${(level - 1) * 20}px` }}
        >
          <div className="detailed-comment-item-header">
            <div className="detailed-comment-author-wrap">
              <Link to={`/profile/${comment.userId?._id}`} className="detailed-comment-author">
                {displayName}
              </Link>
              {isOwner && <span className="own-comment-badge">tú</span>}
            </div>
            <span className="detailed-comment-time">
              {formatDetailedDate(comment.createdAt)}
            </span>
          </div>
          <p className="detailed-comment-content">{comment.content}</p>
          
          {/* Responder en línea o Formulario en línea si está activo */}
          {level < 3 && (isAuthor || showComments) && (
            <div className="comment-action-area" style={{ marginTop: '4px' }}>
              {!isReplyingThis ? (
                <button 
                  type="button" 
                  className="comment-reply-btn"
                  onClick={() => handleReplyClick(comment._id)}
                >
                  Responder
                </button>
              ) : (
                <form 
                  onSubmit={(e) => handleInlineReplySubmit(e, comment._id)} 
                  className="inline-reply-form"
                  style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '6px' }}
                >
                  <input
                    type="text"
                    placeholder={`Responder a @${displayName}...`}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    className="inline-reply-input"
                    maxLength={500}
                    autoFocus
                    required
                    style={{
                      width: '100%',
                      padding: '6px 10px',
                      fontSize: '0.8rem',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-color)',
                      backgroundColor: 'hsl(var(--bg-elevated-hsl))',
                      color: 'var(--text-primary)',
                      outline: 'none'
                    }}
                  />
                  <div className="inline-reply-actions" style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px' }}>
                    <button 
                      type="button" 
                      className="inline-reply-cancel-btn"
                      onClick={() => setActiveReplyId(null)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--text-muted)',
                        fontSize: '0.72rem',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      Cancelar
                    </button>
                    {replyText.trim() && (
                      <button 
                        type="submit" 
                        className="inline-reply-submit-btn"
                        disabled={submitting}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--accent-color)',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        {submitting ? '...' : 'Publicar'}
                      </button>
                    )}
                  </div>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Renderizar las respuestas recursivamente */}
        {replies.map(reply => renderCommentTree(reply, level + 1))}
      </div>
    );
  };

  return (
    <aside className="post-stats-panel">
      <h2 className="post-stats-panel-title">Estadísticas de la Publicación</h2>
      
      {/* 1. VISITAS (VIEWS & VIEWERS) */}
      <section className="post-stats-section">
        <div className="post-stats-section-header">
          <h3 className="post-stats-section-title">Visitas</h3>
          {isAuthor && (
            <span className={`privacy-indicator-badge ${showViews ? 'visible' : 'private'}`}>
              {showViews ? '✅ Público' : '⚠️ Privado'}
            </span>
          )}
        </div>

        {isAuthor || showViews ? (
          <div className="post-stats-data-box">
            <div className="total-counter-row">
              Total de vistas únicas: <strong>{post.views ?? 0} vistas</strong>
            </div>

            {/* Quiénes entraron */}
            {viewersList.length > 0 && (
              <div className="users-list-container">
                <span className="users-list-label">Quiénes ingresaron:</span>
                <div className="users-avatar-list">
                  {viewersList.map(v => (
                    <Link key={v._id} to={`/profile/${v._id}`} className="user-avatar-item-link" title={v.displayName || v.nickName}>
                      {v.avatar ? (
                        <img src={getImageUrl(v.avatar)} alt="Avatar" className="user-avatar-mini" />
                      ) : (
                        <div className="avatar-fallback-mini">
                          {(v.displayName || v.nickName)?.[0]?.toUpperCase()}
                        </div>
                      )}
                      <span className="user-avatar-name-lbl">{v.displayName || v.nickName}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {isAuthor && !showViews && (
              <div className="privacy-warning-msg">
                ⚠️ Oculto al público. Sólo vos como autor podés ver esta información.
              </div>
            )}
          </div>
        ) : (
          <div className="post-stats-blocked-box">
            🔒 El autor ha configurado las estadísticas de visitas como privadas.
          </div>
        )}
      </section>

      {/* 2. ME GUSTA (LIKES) */}
      <section className="post-stats-section">
        <div className="post-stats-section-header">
          <h3 className="post-stats-section-title">Likes</h3>
          {isAuthor && (
            <span className={`privacy-indicator-badge ${showLikes ? 'visible' : 'private'}`}>
              {showLikes ? '✅ Público' : '⚠️ Privado'}
            </span>
          )}
        </div>

        {isAuthor || showLikes ? (
          <div className="post-stats-data-box">
            <div className="total-counter-row">
              Total de likes: <strong>{likesList.length} personas</strong>
            </div>

            {/* Quiénes dieron likes */}
            {likesList.length > 0 && (
              <div className="users-list-container">
                <span className="users-list-label">Quiénes le dieron like:</span>
                <div className="users-avatar-list">
                  {likesList.map(lk => (
                    <Link key={lk._id} to={`/profile/${lk._id}`} className="user-avatar-item-link" title={lk.displayName || lk.nickName}>
                      {lk.avatar ? (
                        <img src={getImageUrl(lk.avatar)} alt="Avatar" className="user-avatar-mini" />
                      ) : (
                        <div className="avatar-fallback-mini">
                          {(lk.displayName || lk.nickName)?.[0]?.toUpperCase()}
                        </div>
                      )}
                      <span className="user-avatar-name-lbl">{lk.displayName || lk.nickName}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {isAuthor && !showLikes && (
              <div className="privacy-warning-msg">
                ⚠️ Oculto al público. Sólo vos como autor podés ver esta información.
              </div>
            )}
          </div>
        ) : (
          <div className="post-stats-blocked-box">
            🔒 El autor ha configurado el detalle de likes como privado.
          </div>
        )}
      </section>

      {/* 3. COMENTARIOS DETALLADOS */}
      <section className="post-stats-section" style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
        <div className="post-stats-section-header" style={{ marginBottom: '8px' }}>
          <h3 className="post-stats-section-title">Comentarios detallados</h3>
          {isAuthor && (
            <span className={`privacy-indicator-badge ${showComments ? 'visible' : 'private'}`}>
              {showComments ? '✅ Público' : '⚠️ Privado'}
            </span>
          )}
        </div>

        {isAuthor || showComments ? (
          <div className="post-stats-data-box" style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {/* Lista detallada con scroll e indentaciones */}
            <div className="detailed-comments-list" style={{ flex: 1, overflowY: 'auto' }}>
              {level1Comments.map(c => renderCommentTree(c))}
              {level1Comments.length === 0 && (
                <p className="text-muted text-xs">No hay comentarios en esta publicación.</p>
              )}
            </div>

            {isAuthor && !showComments && (
              <div className="privacy-warning-msg" style={{ marginBottom: '8px' }}>
                ⚠️ Oculto al público. Sólo vos como autor podés ver esta información.
              </div>
            )}
          </div>
        ) : (
          <div className="post-stats-blocked-box">
            🔒 El autor ha configurado el panel de comentarios detallados como privado.
          </div>
        )}
      </section>
    </aside>
  );
};

// COMPONENTE PRINCIPAL
const PostDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPost = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await postsAPI.getById(id);
      setPost(data);
    } catch (err) {
      setError('No se pudo cargar la publicación. Quizás fue eliminada.');
      showToast('Error al cargar la publicación.');
    } finally {
      setLoading(false);
    }
  }, [id, showToast]);

  useEffect(() => {
    fetchPost();
  }, [fetchPost]);

  const handlePostDeleted = () => {
    showToast('Publicación eliminada correctamente.');
    navigate(-1);
  };

  return (
    <div className="post-detail-container">
      <div className="post-detail-content">
        <button className="post-detail-back-btn" onClick={() => navigate(-1)}>
          ← Volver
        </button>

        {loading && <PostDetailSkeleton />}

        {error && (
          <div className="post-detail-error">
            <p>{error}</p>
            <button className="btn-secondary" onClick={() => navigate('/')}>
              Ir al inicio
            </button>
          </div>
        )}

        {!loading && post && (
          <div className="post-detail-layout">
            <div className="post-detail-card-wrapper">
              <PostCard 
                post={post} 
                onUpdate={fetchPost} 
                onDeleteSuccess={handlePostDeleted} 
                isDetail={true}
              />
            </div>
            
            {/* Panel lateral de estadísticas y comentarios */}
            <PostStatsPanel 
              post={post} 
              onCommentCreated={fetchPost}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default PostDetail;
