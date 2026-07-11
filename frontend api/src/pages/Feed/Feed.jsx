import { useState, useEffect, useCallback } from 'react';
import PostCard from '../../components/PostCard/PostCard';
import { postsAPI } from '../../services/api';
import './Feed.css';

const FeedSkeleton = () => (
  <div className="post-card-skeleton">
    <div className="skeleton-header">
      <div className="skeleton skeleton-circle" style={{ width: 32, height: 32 }} />
      <div className="skeleton" style={{ width: 120, height: 14 }} />
    </div>
    <div className="skeleton" style={{ width: '100%', aspectRatio: '1/1' }} />
    <div className="skeleton-body">
      <div className="skeleton" style={{ width: '40%', height: 12 }} />
      <div className="skeleton" style={{ width: '80%', height: 12 }} />
      <div className="skeleton" style={{ width: '60%', height: 12 }} />
    </div>
  </div>
);

const Feed = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await postsAPI.getAll();
      setPosts([...data].reverse()); // más reciente primero
    } catch {
      setError('No se pudieron cargar las publicaciones.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  return (
    <div className="feed-container">
      <div className="feed-main">
        {loading && Array.from({ length: 3 }).map((_, i) => <FeedSkeleton key={i} />)}

        {error && (
          <div className="feed-error">
            <p>{error}</p>
            <button className="btn-secondary" onClick={fetchPosts}>Reintentar</button>
          </div>
        )}

        {!loading && !error && posts.length === 0 && (
          <div className="feed-empty">
            <h2>No hay publicaciones aún</h2>
            <p>Seguí usuarios o creá la primera publicación.</p>
          </div>
        )}

        {!loading && posts.map(post => (
          <PostCard key={post._id} post={post} onUpdate={fetchPosts} />
        ))}
      </div>
    </div>
  );
};

export default Feed;
