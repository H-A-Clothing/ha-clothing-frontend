import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth.js';
import FormField from '../components/FormField.jsx';
import { fieldErrorsFrom } from '../components/formErrors.js';
import '../account.css';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    first_name: '', last_name: '', email: '', phone: '', password: '',
  });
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
      const payload = {
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        email: form.email.trim(),
        password: form.password,
      };
      if (form.phone.trim()) payload.phone = form.phone.trim();
      await register(payload);
      navigate('/account', { replace: true });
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
        <h1 className="acc-title">Create account</h1>
        {formError && <div className="acc-alert acc-alert-error">{formError}</div>}
        <form onSubmit={onSubmit} noValidate>
          <div className="acc-row">
            <FormField label="First name" name="first_name" value={form.first_name}
              onChange={onChange} error={errors.first_name} autoComplete="given-name" required />
            <FormField label="Last name" name="last_name" value={form.last_name}
              onChange={onChange} error={errors.last_name} autoComplete="family-name" required />
          </div>
          <FormField label="Email" name="email" type="email" value={form.email}
            onChange={onChange} error={errors.email} autoComplete="email" required />
          <FormField label="Phone (optional)" name="phone" type="tel" value={form.phone}
            onChange={onChange} error={errors.phone} autoComplete="tel" />
          <FormField label="Password (8+ characters, letter and number)" name="password"
            type="password" value={form.password} onChange={onChange}
            error={errors.password} autoComplete="new-password" required />
          <button className="acc-btn" type="submit" disabled={submitting}>
            {submitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>
        <div className="acc-links">
          <span>Already have an account?</span>
          <Link to="/login">Log in</Link>
        </div>
      </div>
    </div>
  );
}
