import { useEffect, useState } from "react";
import Icon from "../../../components/Icon";
import { createSupplier, deleteSupplier, listSuppliers, updateSupplier } from "../../../api/inventory";

const EMPTY_FORM = {
  name: "",
  contactName: "",
  email: "",
  phone: "",
  address: "",
  leadTimeDays: "5",
  isActive: true,
};

export default function SuppliersTab({ onNotice, onError }) {
  const [suppliers, setSuppliers] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  async function loadSuppliers() {
    setLoading(true);
    try {
      const data = await listSuppliers({
        search,
        activeOnly: statusFilter === "active",
      });
      const rows = Array.isArray(data) ? data : [];
      setSuppliers(statusFilter === "inactive" ? rows.filter((s) => !s.isActive) : rows);
    } catch (err) {
      onError(err.message || "Could not load suppliers.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSuppliers();
  }, [search, statusFilter]);

  function openNewForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
    onError("");
    onNotice("");
  }

  function openEditForm(supplier) {
    setEditingId(supplier.id);
    setForm({
      name: supplier.name,
      contactName: supplier.contactName || "",
      email: supplier.email || "",
      phone: supplier.phone || "",
      address: supplier.address || "",
      leadTimeDays: String(supplier.leadTimeDays ?? 5),
      isActive: Boolean(supplier.isActive),
    });
    setShowForm(true);
    onError("");
    onNotice("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    onError("");
    onNotice("");
    try {
      const payload = { ...form, leadTimeDays: Number(form.leadTimeDays) };
      if (editingId) {
        await updateSupplier(editingId, payload);
        onNotice(`Supplier "${form.name}" updated.`);
      } else {
        await createSupplier(payload);
        onNotice(`Supplier "${form.name}" added.`);
      }
      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      await loadSuppliers();
    } catch (err) {
      onError(err.message || "Could not save supplier.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(supplier) {
    setDeletingId(supplier.id);
    onError("");
    onNotice("");
    try {
      await deleteSupplier(supplier.id);
      setConfirmDeleteId(null);
      if (editingId === supplier.id) {
        setShowForm(false);
        setEditingId(null);
        setForm(EMPTY_FORM);
      }
      onNotice(`Supplier "${supplier.name}" deleted.`);
      await loadSuppliers();
    } catch (err) {
      onError(err.message || "Could not delete supplier.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="m5-split-stack">
      {showForm && (
        <section className="m8-card">
          <div className="m5-panel-header">
            <h2 className="m8-card-title">{editingId ? "Edit Supplier" : "Add Supplier"}</h2>
            <button
              type="button"
              className="m5-btn-secondary m5-btn-sm"
              onClick={() => setShowForm(false)}
            >
              <Icon name="close" size={14} /> Cancel
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="m5-form-grid">
              <div className="m8-form-group">
                <label className="m8-label" htmlFor="m5-sup-name">Supplier Name</label>
                <input
                  id="m5-sup-name"
                  className="m8-input"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  required
                />
              </div>
              <div className="m8-form-group">
                <label className="m8-label" htmlFor="m5-sup-contact">Contact Person</label>
                <input
                  id="m5-sup-contact"
                  className="m8-input"
                  value={form.contactName}
                  onChange={(e) => setForm((f) => ({ ...f, contactName: e.target.value }))}
                />
              </div>
              <div className="m8-form-group">
                <label className="m8-label" htmlFor="m5-sup-email">Email</label>
                <input
                  id="m5-sup-email"
                  type="email"
                  className="m8-input"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  required
                />
              </div>
              <div className="m8-form-group">
                <label className="m8-label" htmlFor="m5-sup-phone">Phone</label>
                <input
                  id="m5-sup-phone"
                  className="m8-input"
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                />
              </div>
              <div className="m8-form-group">
                <label className="m8-label" htmlFor="m5-sup-lead">Lead Time (Days)</label>
                <input
                  id="m5-sup-lead"
                  type="number"
                  min="0"
                  step="1"
                  className="m8-input"
                  value={form.leadTimeDays}
                  onChange={(e) => setForm((f) => ({ ...f, leadTimeDays: e.target.value }))}
                  required
                />
              </div>
              <div className="m8-form-group">
                <label className="m8-label" htmlFor="m5-sup-address">Address</label>
                <input
                  id="m5-sup-address"
                  className="m8-input"
                  value={form.address}
                  onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                />
              </div>
            </div>

            <div className="m8-form-group">
              <label className="m8-checkbox-row">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
                />
                <span>Active supplier (available for new purchase orders)</span>
              </label>
            </div>

            <button type="submit" className="m8-btn-primary" disabled={submitting}>
              {submitting ? "Saving…" : editingId ? "Save Changes" : "Create Supplier"}
            </button>
          </form>
        </section>
      )}

      <section className="m8-card">
        <div className="m5-toolbar">
          <div className="m5-filters">
            <div className="m5-search-box">
              <Icon name="search" size={16} className="m5-search-icon" />
              <input
                type="search"
                className="m8-input"
                placeholder="Search supplier, contact, or email…"
                aria-label="Search suppliers"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="m8-select m5-filter-select"
              aria-label="Filter by supplier status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Suppliers</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>
          </div>
          <button type="button" className="m8-btn-primary" onClick={openNewForm}>
            <Icon name="plus" size={15} /> Add Supplier
          </button>
        </div>

        <div className="m8-table-wrap">
          <table className="m8-table">
            <thead>
              <tr>
                <th>Supplier</th>
                <th>Contact</th>
                <th>Phone</th>
                <th>Address</th>
                <th className="m5-num">Lead Time</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="m5-empty">Loading suppliers…</td></tr>
              ) : !suppliers.length ? (
                <tr><td colSpan={6} className="m5-empty">No suppliers match your search.</td></tr>
              ) : (
                suppliers.map((sup) => (
                  <tr key={sup.id}>
                    <td><strong>{sup.name}</strong></td>
                    <td>
                      <div className="m5-variant-cell">
                        <span>{sup.contactName || "—"}</span>
                        <span className="m5-variant-meta">{sup.email}</span>
                      </div>
                    </td>
                    <td>{sup.phone || "—"}</td>
                    <td>{sup.address || "—"}</td>
                    <td className="m5-num">{sup.leadTimeDays} days</td>
                    <td>
                      <div className="m5-row-actions">
                        <button
                          type="button"
                          className="m5-btn-secondary m5-btn-sm"
                          onClick={() => openEditForm(sup)}
                        >
                          Edit
                        </button>
                        {confirmDeleteId === sup.id ? (
                          <>
                            <button
                              type="button"
                              className="m5-btn-secondary m5-btn-danger m5-btn-sm"
                              disabled={deletingId === sup.id}
                              onClick={() => handleDelete(sup)}
                            >
                              {deletingId === sup.id ? "Deleting…" : "Confirm"}
                            </button>
                            <button
                              type="button"
                              className="m5-btn-secondary m5-btn-sm"
                              disabled={deletingId === sup.id}
                              onClick={() => setConfirmDeleteId(null)}
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            className="m5-btn-secondary m5-btn-danger m5-btn-sm"
                            onClick={() => setConfirmDeleteId(sup.id)}
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
