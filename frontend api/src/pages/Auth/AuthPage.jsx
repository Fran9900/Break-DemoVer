import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import './AuthPage.css';

const AuthPage = () => {
  const { login, register } = useAuth();
  const { showToast } = useToast();
  const [tab, setTab] = useState('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [loginForm, setLoginForm] = useState({ emailOrNickName: '', password: '' });
  const [registerForm, setRegisterForm] = useState({ nickName: '', email: '', password: '' });

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(loginForm);
      showToast('¡Bienvenido de vuelta!');
    } catch (err) {
      setError(err.response?.data?.message || 'Credenciales incorrectas. Intentá de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    if (registerForm.password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    setLoading(true);
    try {
      await register(registerForm);
      showToast('¡Cuenta creada! Ahora iniciá sesión.');
      setTab('login');
      setLoginForm({ emailOrNickName: registerForm.nickName, password: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Error al registrarse. El nick o email ya existen.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-brand-visual">
          <div className="auth-phone-mockup">
            <div className="auth-phone-screen">
              <div className="mockup-post" />
              <div className="mockup-post" />
              <div className="mockup-post" />
            </div>
          </div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-card">
          <div className="auth-logo">
            <span className="auth-logo-text">Break!</span>
          </div>

          <div className="auth-tabs">
            <button
              className={`auth-tab ${tab === 'login' ? 'active' : ''}`}
              onClick={() => { setTab('login'); setError(''); }}
            >
              Iniciar sesión
            </button>
            <button
              className={`auth-tab ${tab === 'register' ? 'active' : ''}`}
              onClick={() => { setTab('register'); setError(''); }}
            >
              Registrarse
            </button>
          </div>

          {error && <div className="auth-error">{error}</div>}

          {tab === 'login' ? (
            <form className="auth-form" onSubmit={handleLogin}>
              <div className="auth-field">
                <label htmlFor="loginEmail">Usuario o email</label>
                <input
                  id="loginEmail"
                  className="input-field"
                  type="text"
                  placeholder="Nombre de usuario o email"
                  value={loginForm.emailOrNickName}
                  onChange={e => setLoginForm(p => ({ ...p, emailOrNickName: e.target.value }))}
                  required
                  autoComplete="username"
                />
              </div>
              <div className="auth-field">
                <label htmlFor="loginPassword">Contraseña</label>
                <input
                  id="loginPassword"
                  className="input-field"
                  type="password"
                  placeholder="Contraseña"
                  value={loginForm.password}
                  onChange={e => setLoginForm(p => ({ ...p, password: e.target.value }))}
                  required
                  autoComplete="current-password"
                />
              </div>
              <button className="btn-primary w-full auth-submit" type="submit" disabled={loading}>
                {loading ? <span className="spinner" /> : 'Iniciar sesión'}
              </button>
            </form>
          ) : (
            <form className="auth-form" onSubmit={handleRegister}>
              <div className="auth-field">
                <label htmlFor="regNick">Nombre de usuario</label>
                <input
                  id="regNick"
                  className="input-field"
                  type="text"
                  placeholder="tu_usuario"
                  value={registerForm.nickName}
                  onChange={e => setRegisterForm(p => ({ ...p, nickName: e.target.value }))}
                  required
                  autoComplete="username"
                />
              </div>
              <div className="auth-field">
                <label htmlFor="regEmail">Email</label>
                <input
                  id="regEmail"
                  className="input-field"
                  type="email"
                  placeholder="email@ejemplo.com"
                  value={registerForm.email}
                  onChange={e => setRegisterForm(p => ({ ...p, email: e.target.value }))}
                  required
                  autoComplete="email"
                />
              </div>
              <div className="auth-field">
                <label htmlFor="regPassword">Contraseña</label>
                <input
                  id="regPassword"
                  className="input-field"
                  type="password"
                  placeholder="Mínimo 6 caracteres"
                  value={registerForm.password}
                  onChange={e => setRegisterForm(p => ({ ...p, password: e.target.value }))}
                  required
                  autoComplete="new-password"
                />
              </div>
              <button className="btn-primary w-full auth-submit" type="submit" disabled={loading}>
                {loading ? <span className="spinner" /> : 'Crear cuenta'}
              </button>
            </form>
          )}

          <p className="auth-footer">
            Break! — Compartí momentos, conectá con personas.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
