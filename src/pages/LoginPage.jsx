import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../firebase';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { user } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setStatus('');
    setBusy(true);

    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleRecoverPassword = async () => {
    if (!email) {
      setError('Ingresa tu correo para recuperar la contraseña.');
      return;
    }
    setError('');
    setStatus('');
    setBusy(true);

    try {
      await sendPasswordResetEmail(auth, email.trim());
      setStatus('Te enviamos un correo con instrucciones para restablecer tu contraseña.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login">
      <div className="login__panel">
        <h1>Admin Portal</h1>
        <h2>Iniciar sesión</h2>
        <form onSubmit={handleSubmit} className="login__form">
          <label className="field">
            <span>Correo electrónico</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="correo@example.com"
              required
            />
          </label>
          <label className="field">
            <span>Contraseña</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="********"
              required
            />
          </label>
          {error && <div className="alert alert--error">{error}</div>}
          {status && <div className="alert alert--success">{status}</div>}
          <button type="submit" className="btn" disabled={busy}>
            {busy ? 'Ingresando…' : 'Iniciar sesión'}
          </button>
        </form>
        <button type="button" className="link" onClick={handleRecoverPassword} disabled={busy}>
          ¿Olvidaste tu contraseña?
        </button>
      </div>
      <div className="login__brand" />
    </div>
  );
}