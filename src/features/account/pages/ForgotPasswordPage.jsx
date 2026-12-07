import { useState } from 'react';
import { Link } from 'react-router-dom';
import { forgotPassword } from '../../../api/customers.js';
import AuthShell from '../components/AuthShell.jsx';
import FormField from '../components/FormField.jsx';
import { fieldErrorsFrom } from '../components/formErrors.js';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [sentMessage, setSentMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setErrors({});
    setFormError('');
    setSubmitting(true);
    try {
      const data = await forgotPassword(email.trim());
      setSentMessage(data.message);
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
      title="Forgot your"
      accent="password?"
      subtitle="Enter your email and we will send you a link to choose a new one."
      footer={<Link to="/login">Back to log in</Link>}
    >
      {formError && <div className="acc-alert acc-alert-error">{formError}</div>}
      {sentMessage ? (
        <div className="acc-alert acc-alert-ok">{sentMessage}</div>
      ) : (
        <form onSubmit={onSubmit} noValidate>
          <FormField label="Email" name="email" type="email" value={email}
            onChange={(e) => setEmail(e.target.value)} error={errors.email}
            autoComplete="email" required />
          <button className="acc-btn" type="submit" disabled={submitting}>
            {submitting ? 'Sending...' : 'Send reset link'}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
