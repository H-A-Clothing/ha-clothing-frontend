import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { resetPassword } from '../../../api/customers.js';
import AuthShell from '../components/AuthShell.jsx';
import FormField from '../components/FormField.jsx';
import { fieldErrorsFrom } from '../components/formErrors.js';

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [form, setForm] = useState({ password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    setErrors({});
    setFormError('');
    if (form.password !== form.confirm) {
      setErrors({ confirm: 'Passwords do not match.' });
      return;
    }
    setSubmitting(true);
    try {
      await resetPassword(token, form.password);
      setDone(true);
    } catch (err) {
      if (err.status === 422) {
        setErrors(fieldErrorsFrom(err));
      } else {
        setFormError(err.message);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      eyebrow="Password help"
      title="Choose a new"
      accent="password."
      footer={<Link to="/login">Back to log in</Link>}
    >
      {!token ? (
        <div className="acc-alert acc-alert-error">
          This reset link is not valid. Please request a new one.
        </div>
      ) : done ? (
        <div className="acc-alert acc-alert-ok">
          Your password has been reset. You can now log in.
        </div>
      ) : (
        <>
          {formError && <div className="acc-alert acc-alert-error">{formError}</div>}
          <form onSubmit={onSubmit} noValidate>
            <FormField label="New password" name="password" type="password"
              value={form.password} onChange={onChange} error={errors.password}
              autoComplete="new-password"
              hint="At least 8 characters, with a letter and a number." required />
            <FormField label="Confirm password" name="confirm" type="password"
              value={form.confirm} onChange={onChange} error={errors.confirm}
              autoComplete="new-password" required />
            <button className="acc-btn" type="submit" disabled={submitting}>
              {submitting ? 'Saving...' : 'Reset password'}
            </button>
          </form>
        </>
      )}
    </AuthShell>
  );
}
