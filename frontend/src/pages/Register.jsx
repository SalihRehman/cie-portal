import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import FloatingField from '../components/FloatingField.jsx';
import PasswordStrength from '../components/PasswordStrength.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useForm } from '../hooks/useForm.js';
import { validators } from '../utils/validators.js';

const rules = { email: validators.email, orgName: validators.orgName, password: validators.password };

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const { values, errors, change, blur, validate } = useForm({ email: '', orgName: '', password: '' }, rules);
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;
    setBusy(true);
    try {
      await register({ email: values.email.trim(), orgName: values.orgName.trim(), password: values.password });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setServerError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="auth">
      <h1>Create account</h1>
      <p className="muted">Start managing content quality for your organization.</p>
      <form className="auth__form" onSubmit={submit}>
        {serverError && <div className="alert alert--error" role="alert">{serverError}</div>}
        <FloatingField id="email" name="email" type="email" label="Email" autoComplete="email" required value={values.email} onChange={change} onBlur={blur} error={errors.email} />
        <FloatingField id="orgName" name="orgName" type="text" label="Organization" autoComplete="organization" required minLength={2} maxLength={120} value={values.orgName} onChange={change} onBlur={blur} error={errors.orgName} hint="A new name makes you Admin. An existing name joins it as Viewer." />
        <FloatingField id="password" name="password" type="password" label="Password" autoComplete="new-password" required minLength={8} maxLength={72} value={values.password} onChange={change} onBlur={blur} error={errors.password} />
        <PasswordStrength password={values.password} />
        <button type="submit" className="btn btn--primary btn--block" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button>
      </form>
      <p className="auth__alt">Already registered? <Link to="/login">Log in</Link></p>
    </section>
  );
}