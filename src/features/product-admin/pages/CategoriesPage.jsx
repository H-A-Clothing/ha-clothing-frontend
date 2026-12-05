import { useEffect, useState } from "react";
import { createCategory, listCategories, updateCategory } from "../../../api/products";
import { errorMessage } from "../utils";

const emptyForm = { name: "", parent_id: "", description: "", sort_order: "0" };

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const refresh = async () => {
    const response = await listCategories();
    setCategories(response.data);
  };

  useEffect(() => {
    let current = true;
    listCategories()
      .then((response) => current && setCategories(response.data))
      .catch((requestError) => current && setError(errorMessage(requestError, "Could not load categories.")))
      .finally(() => current && setLoading(false));
    return () => {
      current = false;
    };
  }, []);

  const nameOf = new Map(categories.map((category) => [category.id, category.name]));
  const onChange = (event) => setForm((previous) => ({ ...previous, [event.target.name]: event.target.value }));

  const startEdit = (category) => {
    setEditingId(category.id);
    setError("");
    setNotice("");
    setForm({
      name: category.name,
      parent_id: category.parent_id ? String(category.parent_id) : "",
      description: category.description ?? "",
      sort_order: String(category.sort_order ?? 0),
    });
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
    const payload = {
      name: form.name.trim(),
      parent_id: form.parent_id ? Number(form.parent_id) : null,
      description: form.description.trim() || null,
      sort_order: Number(form.sort_order || 0),
    };
    try {
      if (editingId) await updateCategory(editingId, payload);
      else await createCategory(payload);
      setNotice(editingId ? "Category updated." : "Category added.");
      reset();
      await refresh();
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (category) => {
    const { id, name } = category;
    const makeActive = !category.is_active;
    setError("");
    setNotice("");
    try {
      await updateCategory(id, { is_active: makeActive });
      setNotice(`${name} ${makeActive ? "activated" : "deactivated"}.`);
      await refresh();
    } catch (requestError) {
      setError(errorMessage(requestError));
    }
  };

  return (
    <section className="pa-content">
      <div className="pa-heading">
        <div>
          <div className="pa-eyebrow">H&amp;A · Product admin</div>
          <h1>
            Product <em>Categories</em>
          </h1>
          <p>Group the catalogue into categories such as dresses, tops and outerwear.</p>
        </div>
      </div>

      {error && <p className="pa-alert pa-alert--error" role="alert">{error}</p>}
      {notice && <p className="pa-alert pa-alert--success" role="status">{notice}</p>}

      <div className="pa-grid">
        <div className="pa-card">
          <div className="pa-card-head">
            <h2>All categories</h2>
            <span>{categories.length} total</span>
          </div>
          <div className="pa-table-wrap">
            <table className="pa-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Parent</th>
                  <th>Order</th>
                  <th>Products</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr key={category.id}>
                    <td>
                      <strong>{category.name}</strong>
                      <small>{category.slug}</small>
                    </td>
                    <td>{category.parent_id ? nameOf.get(category.parent_id) ?? "—" : "—"}</td>
                    <td>{category.sort_order}</td>
                    <td>{category.product_count ?? 0}</td>
                    <td>
                      <span className={`pa-tag ${category.is_active ? "pa-tag--on" : "pa-tag--off"}`}>
                        {category.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="pa-actions">
                      <button type="button" className="pa-button pa-button--small" onClick={() => startEdit(category)}>
                        Edit
                      </button>
                      <button type="button" className="pa-button pa-button--small" onClick={() => toggleActive(category)}>
                        {category.is_active ? "Deactivate" : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {loading && <div className="pa-empty">Loading categories…</div>}
            {!loading && !categories.length && <div className="pa-empty">No categories yet. Add the first one.</div>}
          </div>
        </div>

        <form className="pa-card pa-form" onSubmit={onSubmit}>
          <div className="pa-card-head">
            <h2>{editingId ? "Edit category" : "Add category"}</h2>
          </div>
          <div className="pa-form-body">
            <label className="pa-field">
              <span>Name <b>*</b></span>
              <input name="name" value={form.name} onChange={onChange} maxLength={100} placeholder="e.g. Dresses" required />
            </label>
            <label className="pa-field">
              <span>Parent category</span>
              <select name="parent_id" value={form.parent_id} onChange={onChange}>
                <option value="">None (top level)</option>
                {categories
                  .filter((category) => category.id !== editingId)
                  .map((category) => (
                    <option value={category.id} key={category.id}>{category.name}</option>
                  ))}
              </select>
            </label>
            <label className="pa-field">
              <span>Display order</span>
              <input name="sort_order" type="number" min="0" step="1" value={form.sort_order} onChange={onChange} />
            </label>
            <label className="pa-field">
              <span>Description</span>
              <textarea name="description" value={form.description} onChange={onChange} maxLength={2000} placeholder="Optional" />
            </label>
            <div className="pa-form-actions">
              {editingId && (
                <button type="button" className="pa-button" onClick={reset}>Cancel</button>
              )}
              <button type="submit" className="pa-button pa-button--primary" disabled={saving}>
                {saving ? "Saving…" : editingId ? "Save changes" : "Add category"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}