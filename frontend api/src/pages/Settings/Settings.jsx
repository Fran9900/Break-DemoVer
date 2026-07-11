import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { usersAPI } from '../../services/api';
import './Settings.css';

const Settings = () => {
  const { user, updateUser } = useAuth();
  const { showToast } = useToast();

  // Email states
  const [newEmail, setNewEmail] = useState('');
  const [showEmailVerify, setShowEmailVerify] = useState(false);
  const [verifyCode, setVerifyCode] = useState('');
  const [emailLoading, setEmailLoading] = useState(false);

  // Password states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passLoading, setPassLoading] = useState(false);

  // Privacy states
  const [showLikesPrivacy, setShowLikesPrivacy] = useState(user?.showLikesPrivacy ?? true);
  const [showViewsPrivacy, setShowViewsPrivacy] = useState(user?.showViewsPrivacy ?? true);
  const [showCommentsPrivacy, setShowCommentsPrivacy] = useState(user?.showCommentsPrivacy ?? true);
  const [privacyLoading, setPrivacyLoading] = useState(false);

  // Configuración de Apariencia (Sección 2 + Zoom accesible)
  const [visualLayout, setVisualLayout] = useState(localStorage.getItem('break_layout') || 'wide');
  const [visualTheme, setVisualTheme] = useState(localStorage.getItem('break_theme') || 'dark');
  const [zoomScale, setZoomScale] = useState(parseFloat(localStorage.getItem('break_zoom') || '1.0'));

  const handleThemeChange = (newTheme) => {
    setVisualTheme(newTheme);
    localStorage.setItem('break_theme', newTheme);
    document.body.className = newTheme === 'dark' ? '' : `theme-${newTheme}`;
  };

  const handleLayoutChange = (newLayout) => {
    setVisualLayout(newLayout);
    localStorage.setItem('break_layout', newLayout);
    if (newLayout === 'compact') {
      document.body.classList.add('layout-compact');
    } else {
      document.body.classList.remove('layout-compact');
    }
    // Avisar al Sidebar que refresque su estado reactivamente
    window.dispatchEvent(new Event('layoutChanged'));
  };

  const handleZoomChange = (e) => {
    const scale = parseFloat(e.target.value);
    setZoomScale(scale);
    localStorage.setItem('break_zoom', scale.toString());
    document.documentElement.style.setProperty('--zoom-factor', scale.toString());
  };

  // Handle Email Update Request (Real)
  const handleEmailRequest = async (e) => {
    e.preventDefault();
    if (!newEmail.trim() || newEmail === user?.email) {
      showToast('Ingresá un correo electrónico diferente al actual.');
      return;
    }

    setEmailLoading(true);
    try {
      await usersAPI.requestEmailChange(newEmail.trim());
      setShowEmailVerify(true);
      showToast(`Código de verificación enviado a ${newEmail}`);
    } catch (err) {
      showToast(err.response?.data?.error || 'Error al solicitar el cambio de correo electrónico.');
    } finally {
      setEmailLoading(false);
    }
  };

  // Confirm Email Update (Real)
  const handleEmailVerifySubmit = async (e) => {
    e.preventDefault();
    if (!verifyCode.trim()) {
      showToast('Ingresá el código de verificación.');
      return;
    }

    setEmailLoading(true);
    try {
      const response = await usersAPI.verifyEmailChange(verifyCode.trim(), newEmail.trim());
      updateUser({ email: newEmail.trim() });
      showToast(response.data?.message || 'Correo electrónico actualizado correctamente.');
      setNewEmail('');
      setShowEmailVerify(false);
      setVerifyCode('');
    } catch (err) {
      showToast(err.response?.data?.error || 'Código incorrecto o expirado.');
    } finally {
      setEmailLoading(false);
    }
  };

  // Handle Password Update
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!currentPassword.trim() || !newPassword.trim()) {
      showToast('Completá ambos campos de contraseña.');
      return;
    }
    if (newPassword.length < 6) {
      showToast('La nueva contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setPassLoading(true);
    try {
      const userId = user._id || user.id;
      await usersAPI.update(userId, { 
        currentPassword: currentPassword.trim(), 
        password: newPassword.trim() 
      });
      showToast('Contraseña actualizada correctamente.');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      showToast(err.response?.data?.error || 'Error al actualizar la contraseña. Verificá tu contraseña actual.');
    } finally {
      setPassLoading(false);
    }
  };

  // Handle Privacy Settings Update
  const handlePrivacySubmit = async (e) => {
    e.preventDefault();
    setPrivacyLoading(true);
    try {
      const userId = user._id || user.id;
      const updateData = {
        showLikesPrivacy,
        showViewsPrivacy,
        showCommentsPrivacy
      };
      await usersAPI.update(userId, updateData);
      updateUser(updateData);
      showToast('Configuración de privacidad visual guardada.');
    } catch (err) {
      showToast('Error al guardar la configuración de privacidad.');
    } finally {
      setPrivacyLoading(false);
    }
  };

  return (
    <div className="settings-container">
      <div className="settings-content">
        <h1 className="settings-main-title">Configuraciones</h1>

        <div className="settings-grid">
          {/* CONFIGURACIÓN DE CUENTA */}
          <section className="settings-section">
            <h2 className="settings-section-title">Configuración de la cuenta</h2>
            
            {/* Cambiar Email */}
            <div className="settings-card">
              <h3 className="settings-card-title">Cambiar correo electrónico</h3>
              <form onSubmit={handleEmailRequest} className="settings-form">
                <div className="settings-field">
                  <label>Correo actual</label>
                  <input 
                    className="input-field disabled" 
                    type="text" 
                    value={user?.email || ''} 
                    disabled 
                  />
                </div>
                
                {!showEmailVerify ? (
                  <>
                    <div className="settings-field">
                      <label htmlFor="newEmail">Nuevo correo electrónico</label>
                      <input 
                        id="newEmail"
                        className="input-field" 
                        type="email" 
                        placeholder="nuevo@correo.com"
                        value={newEmail}
                        onChange={(e) => setNewEmail(e.target.value)}
                        required
                      />
                    </div>
                    <button type="submit" className="btn-primary">
                      Solicitar cambio de correo
                    </button>
                  </>
                ) : (
                  <div className="settings-verify-box">
                    <p className="settings-verify-text">
                      Ingresá el código de 6 dígitos que enviamos a <strong>{newEmail}</strong> para confirmar el cambio.
                    </p>
                    <div className="settings-field">
                      <input 
                        className="input-field" 
                        type="text" 
                        placeholder="Código de verificación"
                        value={verifyCode}
                        onChange={(e) => setVerifyCode(e.target.value)}
                        maxLength={6}
                        required
                      />
                    </div>
                    <div className="settings-verify-actions">
                      <button 
                        type="button" 
                        className="btn-secondary" 
                        onClick={() => { setShowEmailVerify(false); setVerifyCode(''); }}
                        disabled={emailLoading}
                      >
                        Atrás
                      </button>
                      <button 
                        type="button" 
                        className="btn-primary" 
                        onClick={handleEmailVerifySubmit}
                        disabled={emailLoading}
                      >
                        {emailLoading ? <span className="spinner" /> : 'Confirmar cambio'}
                      </button>
                    </div>
                  </div>
                )}
              </form>
            </div>

            {/* Cambiar Contraseña */}
            <div className="settings-card">
              <h3 className="settings-card-title">Cambiar contraseña</h3>
              <form onSubmit={handlePasswordSubmit} className="settings-form">
                <div className="settings-field">
                  <label htmlFor="currentPassword">Contraseña actual</label>
                  <input 
                    id="currentPassword"
                    className="input-field" 
                    type="password" 
                    placeholder="Contraseña actual"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="newPassword">Nueva contraseña</label>
                  <input 
                    id="newPassword"
                    className="input-field" 
                    type="password" 
                    placeholder="Mínimo 6 caracteres"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn-primary" disabled={passLoading}>
                  {passLoading ? <span className="spinner" /> : 'Actualizar contraseña'}
                </button>
              </form>
            </div>
          </section>

          {/* CONFIGURACIÓN VISUAL Y PRIVACIDAD */}
          <section className="settings-section">
            <h2 className="settings-section-title">Configuración visual y privacidad</h2>
            
            {/* PRIVACIDAD DE PUBLICACIONES (FUNCIONAL) */}
            <div className="settings-card">
              <h3 className="settings-card-title">Privacidad de mis publicaciones</h3>
              <p className="settings-card-description" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Configurá qué información detallada podrán ver los demás usuarios cuando entren a tus publicaciones. Vos siempre verás toda la información de tus propios posts.
              </p>
              
              <form onSubmit={handlePrivacySubmit} className="settings-form" style={{ marginTop: '8px' }}>
                <div className="settings-checkbox-field" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <input 
                    id="likesPrivacy"
                    type="checkbox"
                    checked={showLikesPrivacy}
                    onChange={(e) => setShowLikesPrivacy(e.target.checked)}
                    style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                  />
                  <label htmlFor="likesPrivacy" style={{ fontSize: '0.85rem', color: 'var(--text-primary)', cursor: 'pointer' }}>
                    Permitir que otros vean quiénes dieron me gusta
                  </label>
                </div>

                <div className="settings-checkbox-field" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <input 
                    id="viewsPrivacy"
                    type="checkbox"
                    checked={showViewsPrivacy}
                    onChange={(e) => setShowViewsPrivacy(e.target.checked)}
                    style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                  />
                  <label htmlFor="viewsPrivacy" style={{ fontSize: '0.85rem', color: 'var(--text-primary)', cursor: 'pointer' }}>
                    Permitir que otros vean quiénes y cuántas veces se entró
                  </label>
                </div>

                <div className="settings-checkbox-field" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <input 
                    id="commentsPrivacy"
                    type="checkbox"
                    checked={showCommentsPrivacy}
                    onChange={(e) => setShowCommentsPrivacy(e.target.checked)}
                    style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                  />
                  <label htmlFor="commentsPrivacy" style={{ fontSize: '0.85rem', color: 'var(--text-primary)', cursor: 'pointer' }}>
                    Permitir que otros vean el panel de comentarios y tiempos detallados
                  </label>
                </div>

                <button type="submit" className="btn-primary" style={{ marginTop: '8px' }} disabled={privacyLoading}>
                  {privacyLoading ? <span className="spinner" /> : 'Guardar privacidad'}
                </button>
              </form>
            </div>

            {/* CONFIGURACIÓN DE APARIENCIA Y ACCESIBILIDAD (FUNCIONAL - SECCIÓN 2) */}
            <div className="settings-card">
              <h3 className="settings-card-title">Configuración de apariencia</h3>
              <p className="settings-card-description" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Personalizá el aspecto visual, el ancho del menú y el tamaño general de la interfaz según tus preferencias.
              </p>
              
              <div className="settings-form" style={{ marginTop: '12px' }}>
                <div className="settings-field">
                  <label htmlFor="settingsLayout">Ajuste de distribución</label>
                  <select 
                    id="settingsLayout"
                    className="input-field" 
                    value={visualLayout} 
                    onChange={(e) => handleLayoutChange(e.target.value)}
                    style={{ cursor: 'pointer' }}
                  >
                    <option value="wide">Distribuida (Sidebar 244px + Feed centrado)</option>
                    <option value="compact">Compacta (Sidebar minimizada a 72px siempre)</option>
                  </select>
                </div>

                <div className="settings-field">
                  <label htmlFor="settingsTheme">Tema visual de la página</label>
                  <select 
                    id="settingsTheme"
                    className="input-field" 
                    value={visualTheme} 
                    onChange={(e) => handleThemeChange(e.target.value)}
                    style={{ cursor: 'pointer' }}
                  >
                    <option value="dark">Pure Dark (Oscuro de alto contraste)</option>
                    <option value="light">Claro (Estilo clásico)</option>
                    <option value="glass">Glassmorphic (Translúcido moderno)</option>
                  </select>
                </div>

                {/* Control de Zoom accesible */}
                <div className="settings-field">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label htmlFor="settingsZoom">Zoom de la interfaz (Accesibilidad)</label>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent-color)' }}>
                      {Math.round(zoomScale * 100)}%
                    </span>
                  </div>
                  <input
                    id="settingsZoom"
                    type="range"
                    min="0.8"
                    max="1.6"
                    step="0.05"
                    value={zoomScale}
                    onChange={handleZoomChange}
                    style={{
                      width: '100%',
                      accentColor: 'var(--accent-color)',
                      height: '6px',
                      cursor: 'pointer',
                      borderRadius: 'var(--radius-full)',
                      marginTop: '6px'
                    }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                    <span>Más pequeño (80%)</span>
                    <span>Predeterminado (100%)</span>
                    <span>Más grande (160%)</span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Settings;
