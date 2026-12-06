import { useState } from 'react';
import { useAuth } from '../../../hooks/useAuth.js';
import { updateMe } from '../../../api/customers.js';
import FormField from '../components/FormField.jsx';
import { fieldErrorsFrom } from '../components/formErrors.js';

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({
    first_name: user.first_name,
    last_name: user.last_name,
    phone: user.phone || '',
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    setErrors({});
    setMessage({ type: '', text: '' });
    setSaving(true);
    try {
      const payload = {
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
      };
      if (form.phone.trim()) payload.phone = form.phone.trim();
      await updateMe(payload);
      await refreshUser();
      setMessage({ type: 'ok', text: 'Profile updated.' });
    } catch (err) {
      if (err.status === 422) {
        setErrors(fieldErrorsFrom(err));
        setMessage({ type: 'error', text: 'Please fix the highlighted fields.' });
      } else {
        setMessage({ type: 'error', text: err.message });
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <p className="acc-eyebrow">My account</p>
      <h1 className="acc-title">Your <em>profile.</em></h1>
      <p className="acc-subtitle">Your personal details.</p>
      {message.text && (
        <div className={`acc-alert ${message.type === 'ok' ? 'acc-alert-ok' : 'acc-alert-error'}`}>
          {message.text}
        </div>
      )}
      <form className="acc-form-narrow" onSubmit={onSubmit} noValidate>
        <div className="acc-row">
          <FormField label="First name" name="first_name" value={form.first_name}
            onChange={onChange} error={errors.first_name} required />
          <FormField label="Last name" name="last_name" value={form.last_name}
            onChange={onChange} error={errors.last_name} required />
        </div>
        <FormField label="Email" name="email" value={user.email} disabled
          hint="Email cannot be changed." onChange={() => {}} />
        <FormField label="Phone" name="phone" type="tel" value={form.phone}
          onChange={onChange} error={errors.phone} />
        <button className="acc-btn acc-btn-inline" type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save changes'}
        </button>
      </form>
    </>
  );
}
