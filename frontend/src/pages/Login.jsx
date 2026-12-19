import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import FloatingField from '../components/FloatingField.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useForm } from '../hooks/useForm.js';
import { validators } from '../utils/validators.js';

const rules = { email: validators.email, password: validators.loginPassword };

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';
  const { values, errors, change, blur, validate } = useForm({ email: '', password: '' }, rules);
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={from} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;
    setBusy(true);
    try {
      await login(values.email.trim(), values.password);
      navigate(from, { replace: true });
    } catch (err) {
      setServerError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="auth">
      <h1>Log in</h1>
      <p className="muted">Welcome back. Sign in to your CIE Portal account.</p>
      <form className="auth__form" onSubmit={submit}>
        {serverError && <div className="alert alert--error" role="alert">{serverError}</div>}
        <FloatingField id="email" name="email" type="email" label="Email" autoComplete="email" required value={values.email} onChange={change} onBlur={blur} error={errors.email} />
        <FloatingField id="password" name="password" type="password" label="Password" autoComplete="current-password" required value={values.password} onChange={change} onBlur={blur} error={errors.password} />
        <button type="submit" className="btn btn--primary btn--block" disabled={busy}>{busy ? 'Signing in…' : 'Log in'}</button>
      </form>
      <p className="auth__alt">No account? <Link to="/register">Register</Link></p>
    </section>
  );
}