import { useEffect, useState } from "react";
import Icon from "../../../components/Icon";
import { formatPrice } from "../../../utils/formatters";
import { adjustStock, updateLowStockThreshold } from "../../../api/inventory";

const STATUS_BADGE = {
  in_stock: { label: "In Stock", className: "m8-badge status-active" },
  low_stock: { label: "Low Stock", className: "m8-badge m5-badge-warn" },
  out_of_stock: { label: "Out of Stock", className: "m8-badge status-inactive" },
};

const PAGE_SIZE = 8;

export default function InventoryOverviewTab({
  items,
  summary,
  categories,
  filters,
  onFiltersChange,
  loading,
  preselectedVariantId,
  onClearPreselect,
  onUpdated,
  onQuickReorder,
  onNotice,
  onError,
}) {
  const [selectedItem, setSelectedItem] = useState(null);
  const [adjustForm, setAdjustForm] = useState({ type: "stock_in", quantity: "1", note: "" });
  const [thresholdDraft, setThresholdDraft] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [filters.search, filters.category, filters.status]);

  useEffect(() => {
    if (!preselectedVariantId) return;
    const match = items.find((item) => item.variantId === preselectedVariantId);
    if (match) {
      openAdjustPanel(match);
      onClearPreselect?.();
    }
  }, [preselectedVariantId, items]);

  function openAdjustPanel(item) {
    setSelectedItem(item);
    setAdjustForm({ type: "stock_in", quantity: "1", note: "" });
    setThresholdDraft(String(item.lowStockThreshold));
    onError("");
    onNotice("");
  }

  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedItems = items.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  // Live preview of resulting stock quantities for the selected variant.
  const parsedQty = Number(adjustForm.quantity);
  const previewDelta = !Number.isInteger(parsedQty)
    ? 0
    : adjustForm.type === "stock_out"
      ? -parsedQty
      : parsedQty;
  const previewOnHand = selectedItem ? selectedItem.quantityOnHand + previewDelta : 0;
  const previewAvailable = selectedItem ? previewOnHand - selectedItem.quantityReserved : 0;
  const isInvalidPreview =
    selectedItem &&
    (!Number.isInteger(parsedQty) ||
      parsedQty === 0 ||
      (adjustForm.type !== "adjustment" && parsedQty < 0) ||
      previewOnHand < 0 ||
      previewOnHand < selectedItem.quantityReserved);

  async function handleSubmitAdjustment(e) {
    e.preventDefault();
    if (!selectedItem) return;
    setSubmitting(true);
    onError("");
    onNotice("");
    try {
      await adjustStock({
        variantId: selectedItem.variantId,
        type: adjustForm.type,
        quantity: Number(adjustForm.quantity),
        note: adjustForm.note,
      });
      onNotice(`Stock updated for ${selectedItem.sku}.`);
      setSelectedItem(null);
      await onUpdated();
    } catch (err) {
      onError(err.message || "Could not adjust stock.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSaveThreshold(e) {
    e.preventDefault();
    if (!selectedItem) return;
    setSubmitting(true);
    onError("");
    onNotice("");
    try {
      await updateLowStockThreshold(selectedItem.variantId, Number(thresholdDraft));
      onNotice(`Low-stock threshold updated for ${selectedItem.sku}.`);
      setSelectedItem((prev) => (prev ? { ...prev, lowStockThreshold: Number(thresholdDraft) } : null));
      await onUpdated();
    } catch (err) {
      onError(err.message || "Could not update threshold.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="m5-split-stack">
      <div className="m5-kpi-grid" aria-label="Inventory summary">
        <article className="m5-kpi">
          <span className="m5-kpi-label">Tracked Variants</span>
          <strong className="m5-kpi-value">{summary.totalSkus}</strong>
          <span className="m5-kpi-sub">Active SKUs in stock ledger</span>
        </article>
        <article className="m5-kpi">
          <span className="m5-kpi-label">Units On Hand</span>
          <strong className="m5-kpi-value">{summary.totalOnHand}</strong>
          <span className="m5-kpi-sub">{summary.totalReserved} reserved in checkout</span>
        </article>
        <article className="m5-kpi">
          <span className="m5-kpi-label">Available To Sell</span>
          <strong className="m5-kpi-value">{summary.totalAvailable}</strong>
          <span className="m5-kpi-sub">On hand minus reserved</span>
        </article>
        <article className={`m5-kpi ${summary.alertCount > 0 ? "m5-kpi--alert" : ""}`}>
          <span className="m5-kpi-label">Low / Out Alerts</span>
          <strong className="m5-kpi-value">{summary.alertCount}</strong>
          <span className="m5-kpi-sub">Variants at or below threshold</span>
        </article>
        <article className="m5-kpi">
          <span className="m5-kpi-label">Cost Valuation</span>
          <strong className="m5-kpi-value">{formatPrice(summary.totalValuation)}</strong>
          <span className="m5-kpi-sub">Based on current unit cost</span>
        </article>
      </div>

      {selectedItem && (
        <section className="m8-card" aria-label="Adjust variant stock">
          <div className="m5-panel-header">
            <div>
              <h2 className="m8-card-title">
                Adjust Stock · <span className="m5-sku">{selectedItem.sku}</span>
              </h2>
              <p className="m8-subtitle">
                {selectedItem.productName} ({selectedItem.colorName} · {selectedItem.size})
              </p>
            </div>
            <button
              type="button"
              className="m5-btn-secondary m5-btn-sm"
              onClick={() => setSelectedItem(null)}
            >
              <Icon name="close" size={14} /> Close
            </button>
          </div>

          <div className="m5-preview-strip">
            <span>Current On Hand: <strong>{selectedItem.quantityOnHand}</strong></span>
            <span>Reserved: <strong>{selectedItem.quantityReserved}</strong></span>
            <span>Available: <strong>{selectedItem.quantityAvailable}</strong></span>
            <span>
              After Adjustment:{" "}
              <strong className={isInvalidPreview ? "m5-delta-neg" : "m5-delta-pos"}>
                {previewOnHand} on hand ({previewAvailable} available)
              </strong>
            </span>
          </div>

          <div className="m8-grid-2">
            <form onSubmit={handleSubmitAdjustment}>
              <div className="m5-form-grid">
                <div className="m8-form-group">
                  <label className="m8-label" htmlFor="m5-adj-type">Movement Type</label>
                  <select
                    id="m5-adj-type"
                    className="m8-select"
                    value={adjustForm.type}
                    onChange={(e) => setAdjustForm((f) => ({ ...f, type: e.target.value }))}
                  >
                    <option value="stock_in">Stock In (Add units)</option>
                    <option value="stock_out">Stock Out (Damaged / Lost)</option>
                    <option value="adjustment">Count Adjustment (+/-)</option>
                  </select>
                </div>
                <div className="m8-form-group">
                  <label className="m8-label" htmlFor="m5-adj-qty">
                    {adjustForm.type === "adjustment" ? "Quantity Delta (+/-)" : "Quantity"}
                  </label>
                  <input
                    id="m5-adj-qty"
                    type="number"
                    step="1"
                    className="m8-input"
                    value={adjustForm.quantity}
                    onChange={(e) => setAdjustForm((f) => ({ ...f, quantity: e.target.value }))}
                    required
                  />
                </div>
              </div>
              <div className="m8-form-group">
                <label className="m8-label" htmlFor="m5-adj-note">Reason / Reference Note</label>
                <input
                  id="m5-adj-note"
                  type="text"
                  maxLength={255}
                  className="m8-input"
                  placeholder="e.g. Cycle count, QC removal, supplier sample"
                  value={adjustForm.note}
                  onChange={(e) => setAdjustForm((f) => ({ ...f, note: e.target.value }))}
                />
              </div>
              <button
                type="submit"
                className="m8-btn-primary"
                disabled={submitting || isInvalidPreview}
              >
                {submitting ? "Saving…" : "Apply Stock Movement"}
              </button>
            </form>

            <form onSubmit={handleSaveThreshold}>
              <div className="m8-form-group">
                <label className="m8-label" htmlFor="m5-threshold-input">Low-Stock Alert Threshold</label>
                <input
                  id="m5-threshold-input"
                  type="number"
                  min="0"
                  step="1"
                  className="m8-input"
                  value={thresholdDraft}
                  onChange={(e) => setThresholdDraft(e.target.value)}
                  required
                />
              </div>
              <p className="m8-subtitle" style={{ marginBottom: 14 }}>
                Alerts trigger when available stock reaches or falls below this limit.
              </p>
              <button type="submit" className="m5-btn-secondary" disabled={submitting}>
                Update Threshold
              </button>
            </form>
          </div>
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
                placeholder="Search SKU, product, or colour…"
                aria-label="Search inventory"
                value={filters.search}
                onChange={(e) => onFiltersChange((prev) => ({ ...prev, search: e.target.value }))}
              />
            </div>
            <select
              className="m8-select m5-filter-select"
              aria-label="Filter by category"
              value={filters.category}
              onChange={(e) => onFiltersChange((prev) => ({ ...prev, category: e.target.value }))}
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <select
              className="m8-select m5-filter-select"
              aria-label="Filter by stock status"
              value={filters.status}
              onChange={(e) => onFiltersChange((prev) => ({ ...prev, status: e.target.value }))}
            >
              <option value="">All Statuses</option>
              <option value="in_stock">In Stock</option>
              <option value="low_stock">Low Stock</option>
              <option value="out_of_stock">Out of Stock</option>
            </select>
          </div>
        </div>

        <div className="m8-table-wrap">
          <table className="m8-table">
            <thead>
              <tr>
                <th>SKU</th>
                <th>Product &amp; Variant</th>
                <th>Category</th>
                <th className="m5-num">On Hand</th>
                <th className="m5-num">Reserved</th>
                <th className="m5-num">Available</th>
                <th className="m5-num">Threshold</th>
                <th className="m5-num">Unit Cost</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && !items.length ? (
                <tr><td colSpan={10} className="m5-empty">Loading inventory…</td></tr>
              ) : !pagedItems.length ? (
                <tr><td colSpan={10} className="m5-empty">No inventory items match the current filters.</td></tr>
              ) : (
                pagedItems.map((item) => {
                  const badge = STATUS_BADGE[item.status] ?? STATUS_BADGE.in_stock;
                  return (
                    <tr key={item.variantId}>
                      <td><span className="m5-sku">{item.sku}</span></td>
                      <td>
                        <div className="m5-variant-cell">
                          <strong>{item.productName}</strong>
                          <span className="m5-variant-meta">
                            <span className="m5-swatch" style={{ background: item.colorHex }} />
                            {item.colorName} · {item.size}
                          </span>
                        </div>
                      </td>
                      <td>{item.category}</td>
                      <td className="m5-num">{item.quantityOnHand}</td>
                      <td className="m5-num">{item.quantityReserved}</td>
                      <td className="m5-num"><strong>{item.quantityAvailable}</strong></td>
                      <td className="m5-num">{item.lowStockThreshold}</td>
                      <td className="m5-num">{formatPrice(item.unitCost)}</td>
                      <td><span className={badge.className}>{badge.label}</span></td>
                      <td>
                        <div className="m5-row-actions">
                          <button
                            type="button"
                            className="m5-btn-secondary m5-btn-sm"
                            onClick={() => openAdjustPanel(item)}
                          >
                            <Icon name="tune" size={13} /> Adjust
                          </button>
                          {item.status !== "in_stock" && (
                            <button
                              type="button"
                              className="m5-btn-secondary m5-btn-sm"
                              onClick={() => onQuickReorder(item)}
                            >
                              Reorder
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="m5-pagination">
            <span>Page {safePage} of {totalPages} ({items.length} variants)</span>
            <div className="m5-pagination-controls">
              <button
                type="button"
                className="m5-btn-secondary m5-btn-sm"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                <Icon name="arrowLeft" size={13} /> Previous
              </button>
              <button
                type="button"
                className="m5-btn-secondary m5-btn-sm"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next <Icon name="arrowRight" size={13} />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
