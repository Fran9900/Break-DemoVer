import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { postsAPI, postImagesAPI, tagsAPI } from '../../services/api';
import './CreatePostModal.css';

const CloseIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

const UploadIcon = () => (
  <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    <polyline points="17 8 12 3 7 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <line x1="12" y1="3" x2="12" y2="15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

const TrashIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
  </svg>
);

const CreatePostModal = ({ onClose, onPostCreated }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [step, setStep] = useState(1); // 1: upload, 2: details
  const [dragOver, setDragOver] = useState(false);
  
  // Array de imágenes: { type: 'file' | 'url', file?: File, previewUrl: string }
  const [images, setImages] = useState([]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  
  const fileInputRef = useRef(null);
  const addMoreFileInputRef = useRef(null);

  // Tags
  const [allTags, setAllTags] = useState([]);
  const [selectedTagIds, setSelectedTagIds] = useState([]);
  const [newTagInput, setNewTagInput] = useState('');

  // Entrada de URL adicional en el paso 2
  const [showInlineUrlInput, setShowInlineUrlInput] = useState(false);
  const [inlineUrlText, setInlineUrlText] = useState('');

  // Cargar tags al pasar al paso 2
  useEffect(() => {
    if (step === 2) {
      tagsAPI.getAll()
        .then(({ data }) => setAllTags(data))
        .catch(() => {});
    }
  }, [step]);

  const handleFiles = (fileList) => {
    const newImages = [...images];
    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      if (!file.type.startsWith('image/')) {
        showToast('Solo se aceptan imágenes.');
        continue;
      }
      if (newImages.length >= 6) {
        showToast('Máximo de 6 imágenes alcanzado.');
        break;
      }
      newImages.push({
        type: 'file',
        file,
        previewUrl: URL.createObjectURL(file)
      });
    }
    setImages(newImages);
    if (newImages.length > 0) {
      setStep(2);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleUrlSubmit = () => {
    if (!imageUrlInput.trim()) return;
    if (!imageUrlInput.startsWith('http://') && !imageUrlInput.startsWith('https://') && !imageUrlInput.startsWith('data:')) {
      showToast('URL inválida. Debe comenzar con http, https o ser base64.');
      return;
    }
    if (images.length >= 6) {
      showToast('Máximo de 6 imágenes alcanzado.');
      return;
    }
    const newImages = [...images, {
      type: 'url',
      previewUrl: imageUrlInput.trim()
    }];
    setImages(newImages);
    setImageUrlInput('');
    setStep(2);
  };

  const handleInlineUrlSubmit = () => {
    if (!inlineUrlText.trim()) return;
    if (!inlineUrlText.startsWith('http://') && !inlineUrlText.startsWith('https://') && !inlineUrlText.startsWith('data:')) {
      showToast('URL inválida. Debe comenzar con http o https.');
      return;
    }
    if (images.length >= 6) {
      showToast('Máximo de 6 imágenes alcanzado.');
      return;
    }
    setImages(prev => [...prev, {
      type: 'url',
      previewUrl: inlineUrlText.trim()
    }]);
    setInlineUrlText('');
    setShowInlineUrlInput(false);
  };

  const removeImage = (index) => {
    setImages(prev => {
      const updated = prev.filter((_, idx) => idx !== index);
      if (updated.length === 0) {
        setStep(1); // Si se borran todas, volver al paso 1
      }
      return updated;
    });
  };

  // Tags toggle selection
  const toggleTagSelection = (id) => {
    if (selectedTagIds.includes(id)) {
      setSelectedTagIds(prev => prev.filter(tId => tId !== id));
    } else {
      if (selectedTagIds.length >= 5) {
        showToast('Máximo 5 tags por publicación.');
        return;
      }
      setSelectedTagIds(prev => [...prev, id]);
    }
  };

  // Crear tag nuevo
  const handleCreateTag = async (e) => {
    e.preventDefault();
    const name = newTagInput.trim().toLowerCase().replace(/[#\s]/g, '');
    if (!name) return;

    try {
      const existing = allTags.find(t => t.name.toLowerCase() === name);
      if (existing) {
        if (!selectedTagIds.includes(existing._id)) {
          if (selectedTagIds.length >= 5) {
            showToast('Máximo 5 tags por publicación.');
            return;
          }
          setSelectedTagIds(prev => [...prev, existing._id]);
          showToast('Tag seleccionado.');
        }
        setNewTagInput('');
        return;
      }

      const { data } = await tagsAPI.create(name);
      setAllTags(prev => [...prev, data]);
      if (selectedTagIds.length < 5) {
        setSelectedTagIds(prev => [...prev, data._id]);
      }
      setNewTagInput('');
    } catch {
      showToast('Error al crear el tag.');
    }
  };

  const handlePublish = async () => {
    if (images.length === 0) { showToast('Es obligatorio subir al menos 1 imagen.'); return; }
    if (images.length > 6) { showToast('Máximo 6 imágenes permitidas.'); return; }
    if (!description.trim()) { showToast('Escribí una descripción.'); return; }
    if (selectedTagIds.length === 0) {
      showToast('Debés aplicar al menos 1 tag obligatorio.');
      return;
    }

    setLoading(true);
    try {
      const userId = user._id || user.id;

      // 1. URLs a guardar en el post inicialmente
      const urlImages = images.filter(img => img.type === 'url').map(img => img.previewUrl);

      // 2. Crear publicación en el backend
      const { data: newPost } = await postsAPI.create({
        description,
        userId,
        tags: selectedTagIds,
        images: urlImages // URLs externas precargadas
      });

      // 3. Subir todos los archivos locales
      const fileImages = images.filter(img => img.type === 'file');
      for (const img of fileImages) {
        const formData = new FormData();
        formData.append('image', img.file);
        formData.append('postId', newPost._id);
        await postImagesAPI.upload(formData);
      }

      showToast('¡Publicación creada exitosamente!');
      onPostCreated?.();
      onClose();
    } catch (err) {
      console.error("Error al publicar post:", err.response?.data || err);
      const backendError = err.response?.data?.error || err.response?.data?.message || 'Error al publicar.';
      showToast(backendError);
    } finally {
      setLoading(false);
    }
  };

  const displayName = user?.displayName || user?.nickName;

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="create-modal">
        {/* Header */}
        <div className="create-modal-header">
          {step === 2 && (
            <button className="create-modal-back" onClick={() => { setStep(1); setImages([]); setSelectedTagIds([]); setShowInlineUrlInput(false); setInlineUrlText(''); }}>
              ←
            </button>
          )}
          <h2 className="create-modal-title">
            {step === 1 ? 'Crear publicación' : 'Nueva publicación'}
          </h2>
          <button className="create-modal-close" onClick={onClose}>
            <CloseIcon />
          </button>
        </div>

        <div className="divider" />

        {/* Paso 1: Selección inicial de imágenes */}
        {step === 1 && (
          <div
            className={`create-upload-zone ${dragOver ? 'drag-over' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="create-upload-main">
              <UploadIcon />
              <p className="create-upload-title">Arrastrá y soltá fotos aquí</p>
              <p className="create-upload-sub">Seleccioná de 1 a 6 imágenes (PNG, JPG, WEBP)</p>
              <button className="btn-primary" onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}>
                Seleccionar del dispositivo
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                style={{ display: 'none' }}
                onChange={(e) => handleFiles(e.target.files)}
              />
            </div>

            <div className="create-url-section" onClick={(e) => e.stopPropagation()}>
              <div className="create-url-divider">
                <span>o usá enlaces</span>
              </div>
              <div className="create-url-input-wrap">
                <input
                  type="url"
                  placeholder="Pegá la dirección URL de una imagen..."
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  className="input-field"
                />
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={handleUrlSubmit}
                  disabled={!imageUrlInput.trim()}
                >
                  Agregar URL
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Paso 2: Detalles, previsualización de múltiples imágenes y tags */}
        {step === 2 && (
          <div className="create-details">
            <div className="create-preview-container">
              {/* Grilla o lista de imágenes seleccionadas */}
              <div className="create-images-grid">
                {images.map((img, idx) => (
                  <div key={idx} className="create-image-thumbnail-wrapper">
                    <img src={img.previewUrl} alt={`Thumbnail ${idx}`} className="create-image-thumbnail" />
                    <button type="button" className="remove-image-btn" onClick={() => removeImage(idx)}>
                      <TrashIcon />
                    </button>
                  </div>
                ))}

                {/* Botón y opciones para agregar más imágenes (hasta 6) */}
                {images.length < 6 && (
                  <div className="add-more-container-grid">
                    <div className="add-more-dashed-box">
                      <div className="add-more-label">+ Agregar</div>
                      <div className="add-more-buttons-row">
                        <button 
                          type="button" 
                          className="add-more-btn-opt"
                          onClick={() => addMoreFileInputRef.current?.click()}
                          title="Subir archivo"
                        >
                          Local
                        </button>
                        <button 
                          type="button" 
                          className="add-more-btn-opt"
                          onClick={() => setShowInlineUrlInput(prev => !prev)}
                          title="Cargar URL externa"
                        >
                          URL
                        </button>
                      </div>
                    </div>
                    <input
                      ref={addMoreFileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      style={{ display: 'none' }}
                      onChange={(e) => handleFiles(e.target.files)}
                    />
                  </div>
                )}
              </div>

              {/* Input inline para ingresar URL adicional */}
              {showInlineUrlInput && images.length < 6 && (
                <div className="inline-url-adder-box">
                  <input
                    type="url"
                    placeholder="Pegá URL de imagen (http/https)..."
                    value={inlineUrlText}
                    onChange={(e) => setInlineUrlText(e.target.value)}
                    className="input-field text-xs"
                    autoFocus
                  />
                  <div className="inline-url-adder-actions">
                    <button type="button" className="btn-secondary text-xs" onClick={() => { setShowInlineUrlInput(false); setInlineUrlText(''); }} style={{ padding: '4px 8px' }}>
                      Cancelar
                    </button>
                    <button type="button" className="btn-primary text-xs" onClick={handleInlineUrlSubmit} style={{ padding: '4px 8px' }}>
                      Aceptar
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="create-form">
              <div className="create-user-row">
                <div className="avatar-fallback" style={{ width: 32, height: 32, fontSize: '0.8rem' }}>
                  {displayName?.[0]?.toUpperCase()}
                </div>
                <span className="font-semibold" style={{ fontSize: '0.9rem' }}>{displayName}</span>
              </div>

              <textarea
                className="create-textarea"
                placeholder="Escribí una descripción..."
                value={description}
                onChange={e => setDescription(e.target.value)}
                maxLength={2200}
                rows={3}
                autoFocus
              />

              <div className="create-char-count">
                {description.length}/2200
              </div>

              <div className="divider" />

              {/* SECCIÓN DE TAGS OBLIGATORIOS */}
              <div className="create-tags-section">
                <h3 className="create-tags-title">Etiquetas obligatorias (tags) *</h3>
                
                <form onSubmit={handleCreateTag} className="create-tags-input-group">
                  <input
                    type="text"
                    placeholder="nuevo-tag"
                    value={newTagInput}
                    onChange={(e) => setNewTagInput(e.target.value)}
                    className="input-field text-sm"
                  />
                  <button type="submit" className="btn-secondary" disabled={!newTagInput.trim()}>
                    Crear y Seleccionar
                  </button>
                </form>

                <div className="create-tags-selector-list">
                  {allTags.map(tag => {
                    const isSelected = selectedTagIds.includes(tag._id);
                    return (
                      <button
                        key={tag._id}
                        type="button"
                        className={`create-tag-select-chip ${isSelected ? 'active' : ''}`}
                        onClick={() => toggleTagSelection(tag._id)}
                      >
                        #{tag.name}
                      </button>
                    );
                  })}
                </div>

                <div className="create-tags-meta">
                  Seleccionados: {selectedTagIds.length}/5 (Al menos 1 requerido)
                </div>
              </div>

              <div className="divider" />

              <button
                className="btn-primary w-full"
                onClick={handlePublish}
                disabled={loading || !description.trim() || images.length === 0}
                style={{ padding: '12px', marginTop: 'auto' }}
              >
                {loading ? <span className="spinner" /> : 'Compartir'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CreatePostModal;
