import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { usersAPI, postsAPI, getImageUrl } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import EditProfileModal from '../../components/EditProfileModal/EditProfileModal';
import './Profile.css';

const GridIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <rect x="3" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2"/>
    <rect x="14" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2"/>
    <rect x="3" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2"/>
    <rect x="14" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2"/>
  </svg>
);

const HeartFilled = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="white"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>
);

const CommentFilled = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="white"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
);

const ProfileSkeleton = () => (
  <div className="profile-skeleton">
    <div className="profile-header-skeleton">
      <div className="skeleton skeleton-circle" style={{ width: 86, height: 86 }} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="skeleton" style={{ width: 160, height: 16 }} />
        <div style={{ display: 'flex', gap: 24 }}>
          <div className="skeleton" style={{ width: 60, height: 14 }} />
          <div className="skeleton" style={{ width: 80, height: 14 }} />
          <div className="skeleton" style={{ width: 70, height: 14 }} />
        </div>
      </div>
    </div>
    <div className="profile-grid-skeleton">
      {Array.from({ length: 9 }).map((_, i) => (
        <div key={i} className="skeleton" style={{ aspectRatio: '1/1' }} />
      ))}
    </div>
  </div>
);

const Profile = () => {
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  const currentUserId = currentUser?._id || currentUser?.id;
  const isOwnProfile = id === currentUserId;

  const loadProfileData = useCallback(async () => {
    setLoading(true);
    try {
      const [{ data: userData }, { data: allPosts }] = await Promise.all([
        usersAPI.getById(id),
        postsAPI.getAll(),
      ]);
      setProfile(userData);
      const userPosts = allPosts.filter(p =>
        (p.userId?._id || p.userId) === id
      );
      setPosts([...userPosts].reverse());

      const isFollowing = userData.followers?.some(f =>
        (f._id || f) === currentUserId
      );
      setFollowing(isFollowing);
    } catch {
      showToast('Error al cargar el perfil');
    } finally {
      setLoading(false);
    }
  }, [id, currentUserId, showToast]);

  useEffect(() => {
    loadProfileData();
  }, [loadProfileData]);

  const handleFollow = async () => {
    setFollowLoading(true);
    try {
      if (following) {
        await usersAPI.unfollow(currentUserId, id);
        setFollowing(false);
        setProfile(p => ({
          ...p,
          followers: (p.followers || []).filter(f => (f._id || f) !== currentUserId),
        }));
        showToast(`Dejaste de seguir a ${profile?.nickName}`);
      } else {
        await usersAPI.follow(currentUserId, id);
        setFollowing(true);
        setProfile(p => ({
          ...p,
          followers: [...(p.followers || []), currentUserId],
        }));
        showToast(`Ahora seguís a ${profile?.nickName}`);
      }
    } catch {
      showToast('Error al actualizar el seguimiento');
    } finally {
      setFollowLoading(false);
    }
  };

  if (loading) return <ProfileSkeleton />;
  if (!profile) return <div className="profile-error">Perfil no encontrado.</div>;

  return (
    <div className="profile-container">
      {/* Header */}
      <header className="profile-header">
        <div className="profile-avatar-wrap">
          {profile.avatar ? (
            <img src={getImageUrl(profile.avatar)} alt="Avatar" className="avatar profile-avatar-main" />
          ) : (
            <div className="avatar-fallback profile-avatar-main">
              {(profile.displayName || profile.nickName)?.[0]?.toUpperCase()}
            </div>
          )}
        </div>

        <div className="profile-info">
          <div className="profile-top-row flex items-center wrap gap-2">
            <h1 className="profile-nickname">{profile.displayName || profile.nickName}</h1>
            <span className="profile-handle">@{profile.nickName}</span>
            {isOwnProfile ? (
              <button className="btn-secondary profile-action-btn" onClick={() => setEditOpen(true)}>
                Editar perfil
              </button>
            ) : (
              <button
                className={following ? 'btn-secondary profile-action-btn' : 'btn-primary profile-action-btn'}
                onClick={handleFollow}
                disabled={followLoading}
              >
                {followLoading ? <span className="spinner" style={{ width: 14, height: 14 }} /> : following ? 'Siguiendo' : 'Seguir'}
              </button>
            )}
          </div>

          <div className="profile-stats">
            <div className="profile-stat">
              <span className="profile-stat-value">{posts.length}</span>
              <span className="profile-stat-label">publicaciones</span>
            </div>
            <div className="profile-stat">
              <span className="profile-stat-value">{profile.followers?.length ?? 0}</span>
              <span className="profile-stat-label">seguidores</span>
            </div>
            <div className="profile-stat">
              <span className="profile-stat-value">{profile.following?.length ?? 0}</span>
              <span className="profile-stat-label">seguidos</span>
            </div>
          </div>

          {profile.bio && (
            <div className="profile-bio" style={{ fontSize: '0.9rem', fontWeight: 400, marginTop: '12px' }}>
              {profile.bio}
            </div>
          )}
        </div>
      </header>

      {/* Tabs */}
      <div className="profile-tabs">
        <button className="profile-tab active">
          <GridIcon /> Publicaciones
        </button>
      </div>

      {/* Grid */}
      {posts.length === 0 ? (
        <div className="profile-empty">
          <p>Todavía no hay publicaciones</p>
        </div>
      ) : (
        <div className="profile-grid">
          {posts.map(post => {
            const img = post.PostImages?.[0];
            return (
              <Link key={post._id} to={`/post/${post._id}`} className="profile-grid-item">
                {img ? (
                  <img src={getImageUrl(img.url)} alt="Post" loading="lazy" />
                ) : (
                  <div className="profile-grid-placeholder" />
                )}
                <div className="profile-grid-overlay">
                  <span><HeartFilled /> {post.likes?.length ?? 0}</span>
                  <span><CommentFilled /> {post.Comments?.length ?? 0}</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* Edit Profile Modal */}
      {editOpen && (
        <EditProfileModal 
          onClose={() => setEditOpen(false)} 
          onProfileUpdated={loadProfileData} 
        />
      )}
    </div>
  );
};

export default Profile;
