import { useState } from 'react';
import FormField from './FormField.jsx';

const EMPTY = {
  label: '',
  recipient_name: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  district: '',
  postal_code: '',
  is_default: false,
};

function fromAddress(address) {
  if (!address) return EMPTY;
  return {
    label: address.label || '',
    recipient_name: address.recipient_name || '',
    phone: address.phone || '',
    line1: address.line1 || '',
    line2: address.line2 || '',
    city: address.city || '',
    district: address.district || '',
    postal_code: address.postal_code || '',
    is_default: Boolean(address.is_default),
  };
}

// Only send optional fields that have a value (the API ignores empty ones).
function toPayload(form) {
  const payload = {
    recipient_name: form.recipient_name.trim(),
    phone: form.phone.trim(),
    line1: form.line1.trim(),
    city: form.city.trim(),
    is_default: form.is_default,
  };
  ['label', 'line2', 'district', 'postal_code'].forEach((key) => {
    const value = form[key].trim();
    if (value) payload[key] = value;
  });
  return payload;
}

export default function AddressForm({
  address, onSubmit, onCancel, submitting, errors = {}, formError,
}) {
  const [form, setForm] = useState(() => fromAddress(address));

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit(toPayload(form));
  }

  return (
    <form className="acc-addr-form" onSubmit={handleSubmit} noValidate>
      <h2 className="acc-section-title">{address ? 'Edit address' : 'Add a new address'}</h2>
      {formError && <div className="acc-alert acc-alert-error">{formError}</div>}

      <div className="acc-row">
        <FormField label="Label (optional)" name="label" value={form.label}
          onChange={onChange} error={errors.label} hint="For example Home or Work." />
        <FormField label="Recipient name" name="recipient_name" value={form.recipient_name}
          onChange={onChange} error={errors.recipient_name} autoComplete="name" required />
      </div>
      <FormField label="Phone" name="phone" type="tel" value={form.phone}
        onChange={onChange} error={errors.phone} autoComplete="tel" required />
      <FormField label="Address line 1" name="line1" value={form.line1}
        onChange={onChange} error={errors.line1} autoComplete="address-line1" required />
      <FormField label="Address line 2 (optional)" name="line2" value={form.line2}
        onChange={onChange} error={errors.line2} autoComplete="address-line2" />
      <div className="acc-row">
        <FormField label="City" name="city" value={form.city}
          onChange={onChange} error={errors.city} autoComplete="address-level2" required />
        <FormField label="District (optional)" name="district" value={form.district}
          onChange={onChange} error={errors.district} />
      </div>
      <FormField label="Postal code (optional)" name="postal_code" value={form.postal_code}
        onChange={onChange} error={errors.postal_code} autoComplete="postal-code" />

      <label className="acc-check">
        <input
          type="checkbox"
          checked={form.is_default}
          onChange={(e) => setForm((f) => ({ ...f, is_default: e.target.checked }))}
        />
        <span>Use as my default address</span>
      </label>

      <div className="acc-form-actions">
        <button className="acc-btn acc-btn-inline" type="submit" disabled={submitting}>
          {submitting ? 'Saving...' : 'Save address'}
        </button>
        <button className="acc-btn acc-btn-inline acc-btn-ghost" type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
