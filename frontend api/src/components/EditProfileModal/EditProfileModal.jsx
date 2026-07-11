import { useState, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { usersAPI, getImageUrl } from '../../services/api';
import './EditProfileModal.css';

const CloseIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

const EditProfileModal = ({ onClose, onProfileUpdated }) => {
  const { user, updateUser } = useAuth();
  const { showToast } = useToast();
  const [nickname, setNickname] = useState(user?.displayName || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar || '');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(user?.avatar ? getImageUrl(user.avatar) : null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Solo se aceptan archivos de imagen.');
      return;
    }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setAvatarUrl(''); // Limpiar el input de URL si se sube archivo
  };

  const handleUrlChange = (e) => {
    const val = e.target.value;
    setAvatarUrl(val);
    if (val.trim()) {
      setPreviewUrl(val.trim());
      setSelectedFile(null); // Limpiar archivo local si se escribe una URL
    } else {
      setPreviewUrl(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const userId = user._id || user.id;
      
      // 1. Si hay archivo local, subirlo primero
      let finalAvatarUrl = avatarUrl;
      if (selectedFile) {
        const formData = new FormData();
        formData.append('avatar', selectedFile);
        const { data: uploadRes } = await usersAPI.uploadAvatar(userId, formData);
        finalAvatarUrl = uploadRes.avatar;
      }

      // 2. Actualizar el resto de campos (displayName y bio)
      // nickname vacío se manda como null para que use el nickname de registro (Usuario)
      const updateData = {
        bio,
        displayName: nickname.trim() || null,
        avatar: finalAvatarUrl || null
      };

      await usersAPI.update(userId, updateData);
      
      // Actualizar el estado global del usuario logueado en Context
      updateUser(updateData);
      
      showToast('Perfil actualizado correctamente');
      onProfileUpdated?.();
      onClose();
    } catch (err) {
      showToast(err.response?.data?.message || 'Error al actualizar el perfil');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="edit-profile-modal">
        <header className="edit-profile-header">
          <h2 className="edit-profile-title">Editar perfil</h2>
          <button className="edit-profile-close" onClick={onClose}>
            <CloseIcon />
          </button>
        </header>

        <div className="divider" />

        <form className="edit-profile-form" onSubmit={handleSubmit}>
          {/* Foto de perfil actual / preview */}
          <div className="edit-profile-avatar-section">
            <div className="edit-profile-avatar-container" onClick={() => fileInputRef.current?.click()}>
              {previewUrl ? (
                <img src={previewUrl} alt="Avatar" className="edit-profile-avatar-preview" />
              ) : (
                <div className="avatar-fallback" style={{ width: 80, height: 80, fontSize: '2rem' }}>
                  {user?.nickName?.[0]?.toUpperCase()}
                </div>
              )}
              <div className="edit-profile-avatar-overlay">Cambiar</div>
            </div>
            <button 
              type="button" 
              className="text-accent text-sm font-semibold"
              onClick={() => fileInputRef.current?.click()}
            >
              Subir foto local
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleFileChange}
            />
          </div>

          <div className="edit-profile-field">
            <label>Usuario (Nombre de cuenta)</label>
            <input
              className="input-field disabled"
              type="text"
              value={user?.nickName || ''}
              disabled
              style={{ opacity: 0.6, cursor: 'not-allowed' }}
            />
            <span className="edit-profile-help-text">El nombre de usuario es único y no se puede modificar.</span>
          </div>

          <div className="edit-profile-field">
            <label htmlFor="editNickname">Nickname (Nombre público)</label>
            <input
              id="editNickname"
              className="input-field"
              type="text"
              placeholder="¿Cómo querés que te lean?"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              maxLength={30}
            />
            <span className="edit-profile-help-text">Si se deja vacío, se mostrará el nombre de cuenta.</span>
          </div>

          <div className="edit-profile-field">
            <label htmlFor="editAvatarUrl">URL de foto de perfil (Opcional)</label>
            <input
              id="editAvatarUrl"
              className="input-field"
              type="text"
              placeholder="https://ejemplo.com/foto.jpg"
              value={avatarUrl}
              onChange={handleUrlChange}
            />
          </div>

          <div className="edit-profile-field">
            <label htmlFor="editBio">Biografía</label>
            <textarea
              id="editBio"
              className="input-field edit-bio-textarea"
              placeholder="Contanos algo sobre vos..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={150}
              rows={3}
            />
            <span className="edit-profile-char-count">{bio.length}/150</span>
          </div>

          <div className="divider" />

          <div className="edit-profile-actions">
            <button className="btn-secondary" type="button" onClick={onClose} disabled={loading}>
              Cancelar
            </button>
            <button className="btn-primary" type="submit" disabled={loading}>
              {loading ? <span className="spinner" style={{ width: 14, height: 14 }} /> : 'Guardar cambios'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProfileModal;
