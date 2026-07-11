import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { postsAPI } from '../../services/api';
import './PostMenuModal.css';

const PostMenuModal = ({ post, onClose, onUpdate, onDeleteSuccess, onGoToPost }) => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const currentUserId = user?._id || user?.id;
  const isOwner = (post.userId?._id || post.userId) === currentUserId;

  const handleCopyLink = () => {
    const link = `${window.location.origin}/post/${post._id}`;
    navigator.clipboard.writeText(link)
      .then(() => {
        showToast('Enlace copiado al portapapeles');
        onClose();
      })
      .catch(() => {
        showToast('Error al copiar el enlace');
      });
  };

  const handleDelete = async () => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar esta publicación?')) return;
    try {
      await postsAPI.delete(post._id);
      showToast('Publicación eliminada');
      onClose();
      if (onDeleteSuccess) {
        onDeleteSuccess();
      } else if (onUpdate) {
        onUpdate();
      }
    } catch (err) {
      showToast('Error al eliminar la publicación');
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="post-menu-modal" onClick={(e) => e.stopPropagation()}>
        {isOwner && (
          <button className="post-menu-item danger font-bold" onClick={handleDelete}>
            Eliminar
          </button>
        )}
        <button className="post-menu-item" onClick={onGoToPost}>
          Ir a la publicación
        </button>
        <button className="post-menu-item" onClick={handleCopyLink}>
          Copiar enlace
        </button>
        <button className="post-menu-item cancel" onClick={onClose}>
          Cancelar
        </button>
      </div>
    </div>
  );
};

export default PostMenuModal;
