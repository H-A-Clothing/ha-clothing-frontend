import { useEffect, useState } from "react";
import {
  createDiscountCode,
  createPromotion,
  getPromotion,
  listDiscountCodes,
  listPromotions,
  updateDiscountCode,
  updatePromotion,
} from "../../../api/promotions";
import { errorMessage, formatMoney } from "../utils";

const toDateTimeLocal = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 16);
};

const inThirtyDays = () => {
  const date = new Date();
  date.setDate(date.getDate() + 30);
  return toDateTimeLocal(date);
};

const emptyPromotion = {
  name: "",
  description: "",
  discount_type: "percentage",
  discount_value: "",
  starts_at: toDateTimeLocal(new Date()),
  ends_at: inThirtyDays(),
  applies_to_sale_items: false,
  is_active: true,
};

const emptyCode = {
  code: "",
  usage_limit: "",
  min_order_amount: "0",
  is_active: true,
};

export default function PromotionsPage() {
  const [promotions, setPromotions] = useState([]);
  const [codes, setCodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState(emptyPromotion);
  const [codeForm, setCodeForm] = useState(emptyCode);
  const [editingId, setEditingId] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [savingCode, setSavingCode] = useState(false);

  const refreshPromotions = async () => {
    const response = await listPromotions({ limit: 100 });
    setPromotions(response.data);
  };

  const refreshCodes = async (promotionId = selectedId) => {
    const response = await listDiscountCodes(promotionId ? { promotion_id: promotionId, limit: 100 } : { limit: 100 });
    setCodes(response.data);
  };

  useEffect(() => {
    let current = true;
    Promise.all([listPromotions({ limit: 100 }), listDiscountCodes({ limit: 100 })])
      .then(([promotionResponse, codeResponse]) => {
        if (!current) return;
        setPromotions(promotionResponse.data);
        setCodes(codeResponse.data);
      })
      .catch((requestError) => current && setError(errorMessage(requestError, "Could not load promotions.")))
      .finally(() => current && setLoading(false));
    return () => {
      current = false;
    };
  }, []);

  const onPromotionChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((previous) => ({ ...previous, [name]: type === "checkbox" ? checked : value }));
  };

  const onCodeChange = (event) => {
    const { name, value, type, checked } = event.target;
    setCodeForm((previous) => ({ ...previous, [name]: type === "checkbox" ? checked : value }));
  };

  const resetPromotion = () => {
    setEditingId(null);
    setForm({ ...emptyPromotion, starts_at: toDateTimeLocal(new Date()), ends_at: inThirtyDays() });
  };

  const startEdit = async (promotion) => {
    setError("");
    setNotice("");
    try {
      const response = await getPromotion(promotion.id);
      const detailed = response.data;
      setEditingId(detailed.id);
      setForm({
        name: detailed.name,
        description: detailed.description ?? "",
        discount_type: detailed.discount_type,
        discount_value: String(detailed.discount_value),
        starts_at: toDateTimeLocal(detailed.starts_at),
        ends_at: toDateTimeLocal(detailed.ends_at),
        applies_to_sale_items: detailed.applies_to_sale_items,
        is_active: detailed.is_active,
      });
      setSelectedId(detailed.id);
      await refreshCodes(detailed.id);
    } catch (requestError) {
      setError(errorMessage(requestError));
    }
  };

  const onPromotionSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      discount_type: form.discount_type,
      discount_value: Number(form.discount_value),
      starts_at: new Date(form.starts_at).toISOString(),
      ends_at: new Date(form.ends_at).toISOString(),
      applies_to_sale_items: form.applies_to_sale_items,
      is_active: form.is_active,
    };
    try {
      const response = editingId
        ? await updatePromotion(editingId, payload)
        : await createPromotion(payload);
      const saved = response.data;
      setNotice(editingId ? "Promotion updated." : "Promotion created.");
      setSelectedId(saved.id);
      await refreshPromotions();
      await refreshCodes(saved.id);
      resetPromotion();
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setSaving(false);
    }
  };

  const togglePromotion = async (promotion) => {
    setError("");
    setNotice("");
    try {
      await updatePromotion(promotion.id, { is_active: !promotion.is_active });
      setNotice(`${promotion.name} ${promotion.is_active ? "deactivated" : "activated"}.`);
      await refreshPromotions();
    } catch (requestError) {
      setError(errorMessage(requestError));
    }
  };

  const selectPromotion = async (promotion) => {
    setSelectedId(promotion.id);
    setCodeForm(emptyCode);
    setError("");
    await refreshCodes(promotion.id);
  };

  const onCodeSubmit = async (event) => {
    event.preventDefault();
    if (!selectedId) {
      setError("Select a promotion before adding a discount code.");
      return;
    }
    setSavingCode(true);
    setError("");
    setNotice("");
    try {
      await createDiscountCode(selectedId, {
        code: codeForm.code.trim().toUpperCase(),
        usage_limit: codeForm.usage_limit === "" ? null : Number(codeForm.usage_limit),
        min_order_amount: Number(codeForm.min_order_amount || 0),
        is_active: codeForm.is_active,
      });
      setNotice("Discount code created.");
      setCodeForm(emptyCode);
      await refreshCodes(selectedId);
      await refreshPromotions();
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setSavingCode(false);
    }
  };

  const toggleCode = async (code) => {
    setError("");
    setNotice("");
    try {
      await updateDiscountCode(code.id, { is_active: !code.is_active });
      setNotice(`${code.code} ${code.is_active ? "deactivated" : "activated"}.`);
      await refreshCodes();
    } catch (requestError) {
      setError(errorMessage(requestError));
    }
  };

  const selectedPromotion = promotions.find((promotion) => promotion.id === selectedId);

  return (
    <section className="pa-content">
      <div className="pa-heading">
        <div>
          <div className="pa-eyebrow">H&amp;A · Product admin</div>
          <h1>
            Store <em>Promotions</em>
          </h1>
          <p>Create discounts, schedules and coupon codes for the shop.</p>
        </div>
      </div>

      {error && <p className="pa-alert pa-alert--error" role="alert">{error}</p>}
      {notice && <p className="pa-alert pa-alert--success" role="status">{notice}</p>}

      <div className="pa-grid">
        <div className="pa-card">
          <div className="pa-card-head">
            <h2>All promotions</h2>
            <span>{promotions.length} total</span>
          </div>
          <div className="pa-table-wrap">
            <table className="pa-table">
              <thead>
                <tr>
                  <th>Promotion</th>
                  <th>Discount</th>
                  <th>Schedule</th>
                  <th>Status</th>
                  <th>Codes</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {promotions.map((promotion) => (
                  <tr key={promotion.id}>
                    <td>
                      <strong>{promotion.name}</strong>
                      <small>{promotion.description || "Whole-store promotion"}</small>
                    </td>
                    <td>
                      {promotion.discount_type === "percentage"
                        ? `${promotion.discount_value}%`
                        : formatMoney(promotion.discount_value)}
                    </td>
                    <td>
                      <strong>{new Date(promotion.starts_at).toLocaleDateString()}</strong>
                      <small>to {new Date(promotion.ends_at).toLocaleDateString()}</small>
                    </td>
                    <td>
                      <span className={`pa-tag ${promotion.status === "active" ? "pa-tag--on" : "pa-tag--off"}`}>
                        {promotion.status}
                      </span>
                    </td>
                    <td>{promotion.code_count ?? 0}</td>
                    <td className="pa-actions">
                      <button type="button" className="pa-button pa-button--small" onClick={() => startEdit(promotion)}>
                        Edit
                      </button>
                      <button type="button" className="pa-button pa-button--small" onClick={() => selectPromotion(promotion)}>
                        Codes
                      </button>
                      <button type="button" className="pa-button pa-button--small" onClick={() => togglePromotion(promotion)}>
                        {promotion.is_active ? "Deactivate" : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {loading && <div className="pa-empty">Loading promotions…</div>}
            {!loading && !promotions.length && <div className="pa-empty">No promotions yet. Add the first one.</div>}
          </div>
        </div>

        <form className="pa-card pa-form" onSubmit={onPromotionSubmit}>
          <div className="pa-card-head">
            <h2>{editingId ? "Edit promotion" : "Add promotion"}</h2>
          </div>
          <div className="pa-form-body">
            <label className="pa-field">
              <span>Name <b>*</b></span>
              <input name="name" value={form.name} onChange={onPromotionChange} maxLength={150} required />
            </label>
            <label className="pa-field">
              <span>Description</span>
              <textarea name="description" value={form.description} onChange={onPromotionChange} maxLength={2000} />
            </label>
            <div className="pa-form-grid">
              <label className="pa-field">
                <span>Type <b>*</b></span>
                <select name="discount_type" value={form.discount_type} onChange={onPromotionChange}>
                  <option value="percentage">Percentage</option>
                  <option value="fixed">Fixed amount</option>
                </select>
              </label>
              <label className="pa-field">
                <span>{form.discount_type === "percentage" ? "Percentage" : "Amount"} <b>*</b></span>
                <input
                  name="discount_value"
                  type="number"
                  min="0.01"
                  max={form.discount_type === "percentage" ? "100" : "99999999.99"}
                  step="0.01"
                  value={form.discount_value}
                  onChange={onPromotionChange}
                  required
                />
              </label>
            </div>
            <label className="pa-field">
              <span>Starts <b>*</b></span>
              <input name="starts_at" type="datetime-local" value={form.starts_at} onChange={onPromotionChange} required />
            </label>
            <label className="pa-field">
              <span>Ends <b>*</b></span>
              <input name="ends_at" type="datetime-local" value={form.ends_at} onChange={onPromotionChange} required />
            </label>
            <div className="pa-checks">
              <label>
                <input name="applies_to_sale_items" type="checkbox" checked={form.applies_to_sale_items} onChange={onPromotionChange} />
                Apply to sale items
              </label>
              <label>
                <input name="is_active" type="checkbox" checked={form.is_active} onChange={onPromotionChange} />
                Active
              </label>
            </div>
            <div className="pa-form-actions">
              {editingId && <button type="button" className="pa-button" onClick={resetPromotion}>Cancel</button>}
              <button type="submit" className="pa-button pa-button--primary" disabled={saving}>
                {saving ? "Saving…" : editingId ? "Save changes" : "Add promotion"}
              </button>
            </div>
          </div>
        </form>
      </div>

      <div className="pa-section pa-grid">
        <div className="pa-card">
          <div className="pa-card-head">
            <h2>Discount codes</h2>
            <span>{selectedPromotion ? selectedPromotion.name : "Select a promotion"}</span>
          </div>
          <div className="pa-table-wrap">
            <table className="pa-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Promotion</th>
                  <th>Minimum order</th>
                  <th>Usage</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {codes.map((code) => (
                  <tr key={code.id}>
                    <td><strong>{code.code}</strong></td>
                    <td>{code.promotion_name ?? selectedPromotion?.name ?? "—"}</td>
                    <td>{formatMoney(code.min_order_amount)}</td>
                    <td>{code.times_used}{code.usage_limit ? ` / ${code.usage_limit}` : " / Unlimited"}</td>
                    <td>
                      <span className={`pa-tag ${code.is_active ? "pa-tag--on" : "pa-tag--off"}`}>
                        {code.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="pa-actions">
                      <button type="button" className="pa-button pa-button--small" onClick={() => toggleCode(code)}>
                        {code.is_active ? "Deactivate" : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!codes.length && <div className="pa-empty">No discount codes found.</div>}
          </div>
        </div>

        <form className="pa-card pa-form" onSubmit={onCodeSubmit}>
          <div className="pa-card-head">
            <h2>Add discount code</h2>
          </div>
          <div className="pa-form-body">
            <label className="pa-field">
              <span>Code <b>*</b></span>
              <input
                name="code"
                value={codeForm.code}
                onChange={onCodeChange}
                pattern="[A-Za-z0-9-]{3,50}"
                maxLength={50}
                placeholder="SAVE20"
                required
              />
            </label>
            <label className="pa-field">
              <span>Usage limit</span>
              <input name="usage_limit" type="number" min="1" step="1" value={codeForm.usage_limit} onChange={onCodeChange} placeholder="Unlimited" />
            </label>
            <label className="pa-field">
              <span>Minimum order amount</span>
              <input name="min_order_amount" type="number" min="0" step="0.01" value={codeForm.min_order_amount} onChange={onCodeChange} />
            </label>
            <label className="pa-checks">
              <input name="is_active" type="checkbox" checked={codeForm.is_active} onChange={onCodeChange} />
              Active
            </label>
            <div className="pa-form-actions">
              <button type="submit" className="pa-button pa-button--primary" disabled={savingCode || !selectedId}>
                {savingCode ? "Adding…" : "Add code"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}
