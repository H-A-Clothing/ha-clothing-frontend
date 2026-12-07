import { useEffect, useState } from "react";
import { createColor, listColors, updateColor } from "../../../api/products";
import { errorMessage } from "../utils";

const emptyForm = { name: "", hex: "#b8a4e3" };

export default function ColorsPage() {
  const [colors, setColors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const refresh = async () => {
    const response = await listColors();
    setColors(response.data);
  };

  useEffect(() => {
    let current = true;
    listColors()
      .then((response) => current && setColors(response.data))
      .catch((requestError) => current && setError(errorMessage(requestError, "Could not load colours.")))
      .finally(() => current && setLoading(false));
    return () => {
      current = false;
    };
  }, []);

  const onChange = (event) => setForm((previous) => ({ ...previous, [event.target.name]: event.target.value }));

  const startEdit = (color) => {
    setEditingId(color.id);
    setError("");
    setNotice("");
    setForm({ name: color.name, hex: color.hex });
  };

  const reset = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    const payload = { name: form.name.trim(), hex: form.hex.trim() };
    try {
      if (editingId) await updateColor(editingId, payload);
      else await createColor(payload);
      setNotice(editingId ? "Colour updated." : "Colour added.");
      reset();
      await refresh();
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="pa-content">
      <div className="pa-heading">
        <div>
          <div className="pa-eyebrow">H&amp;A · Product admin</div>
          <h1>
            Product <em>Colours</em>
          </h1>
          <p>Colours are used when you add size and colour variants to a product.</p>
        </div>
      </div>

      {error && <p className="pa-alert pa-alert--error" role="alert">{error}</p>}
      {notice && <p className="pa-alert pa-alert--success" role="status">{notice}</p>}

      <div className="pa-grid">
        <div className="pa-card">
          <div className="pa-card-head">
            <h2>All colours</h2>
            <span>{colors.length} total</span>
          </div>
          <div className="pa-table-wrap">
            <table className="pa-table">
              <thead>
                <tr>
                  <th>Colour</th>
                  <th>Hex</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {colors.map((color) => (
                  <tr key={color.id}>
                    <td>
                      <span className="pa-swatch" style={{ background: color.hex }} aria-hidden="true" />
                      <strong className="pa-swatch-name">{color.name}</strong>
                    </td>
                    <td>{color.hex}</td>
                    <td className="pa-actions">
                      <button type="button" className="pa-button pa-button--small" onClick={() => startEdit(color)}>
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {loading && <div className="pa-empty">Loading colours…</div>}
            {!loading && !colors.length && <div className="pa-empty">No colours yet. Add the first one.</div>}
          </div>
        </div>

        <form className="pa-card pa-form" onSubmit={onSubmit}>
          <div className="pa-card-head">
            <h2>{editingId ? "Edit colour" : "Add colour"}</h2>
          </div>
          <div className="pa-form-body">
            <label className="pa-field">
              <span>Name <b>*</b></span>
              <input name="name" value={form.name} onChange={onChange} maxLength={50} placeholder="e.g. Lilac Mist" required />
            </label>
            <div className="pa-field">
              <span>Colour <b>*</b></span>
              <div className="pa-color-input">
                <input
                  type="color"
                  aria-label="Pick a colour"
                  value={/^#[0-9a-fA-F]{6}$/.test(form.hex) ? form.hex : "#000000"}
                  onChange={(event) => setForm((previous) => ({ ...previous, hex: event.target.value }))}
                />
                <input
                  name="hex"
                  aria-label="Hex code"
                  value={form.hex}
                  onChange={onChange}
                  pattern="#[0-9a-fA-F]{6}"
                  maxLength={7}
                  placeholder="#b8a4e3"
                  required
                />
              </div>
            </div>
            <div className="pa-form-actions">
              {editingId && (
                <button type="button" className="pa-button" onClick={reset}>Cancel</button>
              )}
              <button type="submit" className="pa-button pa-button--primary" disabled={saving}>
                {saving ? "Saving…" : editingId ? "Save changes" : "Add colour"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}