import { useCallback, useEffect, useState } from 'react';
import {
  createAddress, deleteAddress, listAddresses, updateAddress,
} from '../../../api/customers.js';
import AddressForm from '../components/AddressForm.jsx';
import { fieldErrorsFrom } from '../components/formErrors.js';

export default function AddressesPage() {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  // editing: null (closed) | 'new' | an address object
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoadError('');
    try {
      const data = await listAddresses();
      setAddresses(data.addresses);
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function openForm(target) {
    setEditing(target);
    setFieldErrors({});
    setFormError('');
    setMessage({ type: '', text: '' });
  }

  async function handleSave(payload) {
    setSaving(true);
    setFieldErrors({});
    setFormError('');
    try {
      if (editing === 'new') {
        await createAddress(payload);
      } else {
        await updateAddress(editing.id, payload);
      }
      setEditing(null);
      setMessage({ type: 'ok', text: 'Address saved.' });
      await load();
    } catch (err) {
      if (err.status === 422) {
        setFieldErrors(fieldErrorsFrom(err));
        setFormError('Please fix the highlighted fields.');
      } else {
        setFormError(err.message);
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleMakeDefault(address) {
    setBusyId(address.id);
    setMessage({ type: '', text: '' });
    try {
      await updateAddress(address.id, { is_default: true });
      await load();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(address) {
    if (!window.confirm('Delete this address?')) return;
    setBusyId(address.id);
    setMessage({ type: '', text: '' });
    try {
      await deleteAddress(address.id);
      setMessage({ type: 'ok', text: 'Address deleted.' });
      await load();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <p className="acc-eyebrow">My account</p>
      <h1 className="acc-title">Saved <em>addresses.</em></h1>
      <p className="acc-subtitle">Choose where your orders are delivered.</p>

      {message.text && (
        <div className={`acc-alert ${message.type === 'ok' ? 'acc-alert-ok' : 'acc-alert-error'}`}>
          {message.text}
        </div>
      )}

      {editing ? (
        <AddressForm
          key={editing === 'new' ? 'new' : editing.id}
          address={editing === 'new' ? null : editing}
          onSubmit={handleSave}
          onCancel={() => setEditing(null)}
          submitting={saving}
          errors={fieldErrors}
          formError={formError}
        />
      ) : (
        <>
          <div className="acc-toolbar">
            <button className="acc-btn acc-btn-inline" onClick={() => openForm('new')}>
              Add new address
            </button>
          </div>

          {loading && <p className="acc-muted">Loading your addresses...</p>}
          {loadError && <div className="acc-alert acc-alert-error">{loadError}</div>}
          {!loading && !loadError && addresses.length === 0 && (
            <p className="acc-muted">You have not saved any addresses yet.</p>
          )}

          <div className="acc-addr-grid">
            {addresses.map((a) => (
              <article key={a.id} className={`acc-addr-card${a.is_default ? ' is-default' : ''}`}>
                <div className="acc-addr-head">
                  <strong>{a.label || 'Address'}</strong>
                  {a.is_default && <span className="acc-badge">Default</span>}
                </div>
                <p className="acc-addr-lines">
                  {a.recipient_name}<br />
                  {a.line1}<br />
                  {a.line2 && <>{a.line2}<br /></>}
                  {a.city}{a.district ? `, ${a.district}` : ''}{a.postal_code ? ` ${a.postal_code}` : ''}<br />
                  {a.country}<br />
                  {a.phone}
                </p>
                <div className="acc-addr-actions">
                  <button className="acc-link-btn" onClick={() => openForm(a)} disabled={busyId === a.id}>
                    Edit
                  </button>
                  {!a.is_default && (
                    <button className="acc-link-btn" onClick={() => handleMakeDefault(a)}
                      disabled={busyId === a.id}>
                      Make default
                    </button>
                  )}
                  <button className="acc-link-btn acc-link-danger" onClick={() => handleDelete(a)}
                    disabled={busyId === a.id}>
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </>
  );
}
