import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth.js';
import FormField from '../components/FormField.jsx';
import { fieldErrorsFrom } from '../components/formErrors.js';
import '../account.css';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    setErrors({});
    setFormError('');
    setSubmitting(true);
    try {
      await login(form.email.trim(), form.password);
      navigate(location.state?.from || '/account', { replace: true });
    } catch (err) {
      if (err.status === 422) {
        setErrors(fieldErrorsFrom(err));
        setFormError('Please fix the highlighted fields.');
      } else {
        setFormError(err.message);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="acc-page">
      <div className="acc-card">
        <h1 className="acc-title">Log in</h1>
        {formError && <div className="acc-alert acc-alert-error">{formError}</div>}
        <form onSubmit={onSubmit} noValidate>
          <FormField label="Email" name="email" type="email" value={form.email}
            onChange={onChange} error={errors.email} autoComplete="email" required />
          <FormField label="Password" name="password" type="password" value={form.password}
            onChange={onChange} error={errors.password} autoComplete="current-password" required />
          <button className="acc-btn" type="submit" disabled={submitting}>
            {submitting ? 'Logging in...' : 'Log in'}
          </button>
        </form>
        <div className="acc-links">
          <Link to="/forgot-password">Forgot password?</Link>
          <Link to="/register">Create an account</Link>
        </div>
      </div>
    </div>
  );
}
