import { useEffect, useState } from "react";
import Icon from "../../../components/Icon";
import { formatDate, formatPrice } from "../../../utils/formatters";
import {
  createPurchaseOrder,
  listPurchaseOrders,
  listSuppliers,
  receivePurchaseOrder,
  updatePurchaseOrderStatus,
} from "../../../api/inventory";

const PO_STATUS_BADGE = {
  draft: { label: "Draft", className: "m8-badge m5-badge-neutral" },
  ordered: { label: "Ordered", className: "m8-badge" },
  partially_received: { label: "Partially Received", className: "m8-badge m5-badge-warn" },
  received: { label: "Received", className: "m8-badge status-active" },
  cancelled: { label: "Cancelled", className: "m8-badge status-inactive" },
};

export default function PurchaseOrdersTab({
  inventoryItems,
  reorderDraftVariant,
  onClearReorderDraft,
  onStockChanged,
  onNotice,
  onError,
}) {
  const [orders, setOrders] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);

  const [showCreate, setShowCreate] = useState(false);
  const [poForm, setPoForm] = useState({ supplierId: "", expectedDate: "", notes: "", status: "ordered" });
  const [poLines, setPoLines] = useState([{ variantId: "", quantityOrdered: "10", unitCost: "" }]);
  const [submitting, setSubmitting] = useState(false);

  const [selectedPoId, setSelectedPoId] = useState(null);
  const [receiveInputs, setReceiveInputs] = useState({});

  async function loadData() {
    setLoading(true);
    try {
      const [poData, supplierData] = await Promise.all([
        listPurchaseOrders({ search, status: statusFilter }),
        listSuppliers({ activeOnly: true }),
      ]);
      setOrders(Array.isArray(poData) ? poData : []);
      setSuppliers(Array.isArray(supplierData) ? supplierData : []);
    } catch (err) {
      onError(err.message || "Could not load purchase orders.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [search, statusFilter]);

  useEffect(() => {
    if (!reorderDraftVariant) return;
    setShowCreate(true);
    setSelectedPoId(null);
    setPoLines([
      {
        variantId: String(reorderDraftVariant.variantId),
        quantityOrdered: String(Math.max(5, reorderDraftVariant.lowStockThreshold * 2)),
        unitCost: String(reorderDraftVariant.unitCost ?? 0),
      },
    ]);
    onClearReorderDraft?.();
  }, [reorderDraftVariant]);

  const selectedPo = orders.find((po) => po.id === selectedPoId) ?? null;

  function openDetails(po) {
    setSelectedPoId(po.id);
    setShowCreate(false);
    const defaults = {};
    po.items.forEach((line) => {
      const remaining = line.quantityOrdered - line.quantityReceived;
      defaults[line.id] = remaining > 0 ? String(remaining) : "0";
    });
    setReceiveInputs(defaults);
    onError("");
    onNotice("");
  }

  function handleOpenCreate() {
    setSelectedPoId(null);
    setShowCreate(true);
    const firstVariant = inventoryItems[0];
    setPoForm({
      supplierId: suppliers[0] ? String(suppliers[0].id) : "",
      expectedDate: "",
      notes: "",
      status: "ordered",
    });
    setPoLines([
      firstVariant
        ? {
            variantId: String(firstVariant.variantId),
            quantityOrdered: "10",
            unitCost: String(firstVariant.unitCost ?? 0),
          }
        : { variantId: "", quantityOrdered: "1", unitCost: "0" },
    ]);
    onError("");
    onNotice("");
  }

  function updateLine(index, field, value) {
    setPoLines((lines) =>
      lines.map((line, i) => {
        if (i !== index) return line;
        const next = { ...line, [field]: value };
        if (field === "variantId") {
          const variant = inventoryItems.find((v) => v.variantId === Number(value));
          if (variant) next.unitCost = String(variant.unitCost ?? 0);
        }
        return next;
      })
    );
  }

  async function handleCreatePo(e) {
    e.preventDefault();
    setSubmitting(true);
    onError("");
    onNotice("");
    try {
      const created = await createPurchaseOrder({
        ...poForm,
        supplierId: Number(poForm.supplierId),
        items: poLines.map((l) => ({
          variantId: Number(l.variantId),
          quantityOrdered: Number(l.quantityOrdered),
          unitCost: Number(l.unitCost),
        })),
      });
      onNotice(`Purchase order ${created.poNumber} created.`);
      setShowCreate(false);
      await loadData();
      setSelectedPoId(created.id);
    } catch (err) {
      onError(err.message || "Could not create purchase order.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusChange(po, nextStatus) {
    setSubmitting(true);
    onError("");
    onNotice("");
    try {
      await updatePurchaseOrderStatus(po.id, nextStatus);
      onNotice(`${po.poNumber} marked as ${nextStatus}.`);
      await loadData();
    } catch (err) {
      onError(err.message || "Could not update purchase order status.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReceiveSubmit(e) {
    e.preventDefault();
    if (!selectedPo) return;
    setSubmitting(true);
    onError("");
    onNotice("");
    try {
      const receipts = selectedPo.items
        .map((line) => ({ itemId: line.id, quantity: Number(receiveInputs[line.id] || 0) }))
        .filter((r) => r.quantity > 0);
      const updated = await receivePurchaseOrder(selectedPo.id, receipts);
      onNotice(`Stock received for ${updated.poNumber}. Stock levels and valuation updated.`);
      await Promise.all([loadData(), onStockChanged()]);
      openDetails(updated);
    } catch (err) {
      onError(err.message || "Could not receive stock.");
    } finally {
      setSubmitting(false);
    }
  }

  const draftPoTotal = poLines.reduce(
    (sum, line) => sum + (Number(line.quantityOrdered) || 0) * (Number(line.unitCost) || 0),
    0
  );

  return (
    <div className="m5-split-stack">
      {showCreate && (
        <section className="m8-card">
          <div className="m5-panel-header">
            <h2 className="m8-card-title">New Purchase Order</h2>
            <button
              type="button"
              className="m5-btn-secondary m5-btn-sm"
              onClick={() => setShowCreate(false)}
            >
              <Icon name="close" size={14} /> Cancel
            </button>
          </div>

          <form onSubmit={handleCreatePo}>
            <div className="m5-form-grid">
              <div className="m8-form-group">
                <label className="m8-label" htmlFor="m5-po-sup">Supplier</label>
                <select
                  id="m5-po-sup"
                  className="m8-select"
                  value={poForm.supplierId}
                  onChange={(e) => setPoForm((f) => ({ ...f, supplierId: e.target.value }))}
                  required
                >
                  <option value="">Select active supplier…</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.leadTimeDays}d lead)
                    </option>
                  ))}
                </select>
              </div>
              <div className="m8-form-group">
                <label className="m8-label" htmlFor="m5-po-date">Expected Delivery</label>
                <input
                  id="m5-po-date"
                  type="date"
                  className="m8-input"
                  value={poForm.expectedDate}
                  onChange={(e) => setPoForm((f) => ({ ...f, expectedDate: e.target.value }))}
                />
              </div>
              <div className="m8-form-group">
                <label className="m8-label" htmlFor="m5-po-status">Initial Status</label>
                <select
                  id="m5-po-status"
                  className="m8-select"
                  value={poForm.status}
                  onChange={(e) => setPoForm((f) => ({ ...f, status: e.target.value }))}
                >
                  <option value="ordered">Ordered (Send to supplier)</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
              <div className="m8-form-group">
                <label className="m8-label" htmlFor="m5-po-notes">Notes</label>
                <input
                  id="m5-po-notes"
                  className="m8-input"
                  placeholder="Optional procurement note"
                  value={poForm.notes}
                  onChange={(e) => setPoForm((f) => ({ ...f, notes: e.target.value }))}
                />
              </div>
            </div>

            <div className="m5-panel-header" style={{ marginTop: 8 }}>
              <span className="m8-label" style={{ margin: 0 }}>Order Line Items</span>
              <button
                type="button"
                className="m5-btn-secondary m5-btn-sm"
                onClick={() =>
                  setPoLines((lines) => [
                    ...lines,
                    { variantId: "", quantityOrdered: "10", unitCost: "0" },
                  ])
                }
              >
                <Icon name="plus" size={13} /> Add Line
              </button>
            </div>

            <div className="m5-po-lines">
              {poLines.map((line, index) => (
                <div className="m5-po-line" key={index}>
                  <div>
                    <label className="m8-label" htmlFor={`m5-line-var-${index}`}>Variant</label>
                    <select
                      id={`m5-line-var-${index}`}
                      className="m8-select"
                      value={line.variantId}
                      onChange={(e) => updateLine(index, "variantId", e.target.value)}
                      required
                    >
                      <option value="">Choose SKU…</option>
                      {inventoryItems.map((item) => (
                        <option key={item.variantId} value={item.variantId}>
                          {item.sku} — {item.productName} ({item.colorName} · {item.size})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="m8-label" htmlFor={`m5-line-qty-${index}`}>Qty</label>
                    <input
                      id={`m5-line-qty-${index}`}
                      type="number"
                      min="1"
                      step="1"
                      className="m8-input"
                      value={line.quantityOrdered}
                      onChange={(e) => updateLine(index, "quantityOrdered", e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="m8-label" htmlFor={`m5-line-cost-${index}`}>Unit Cost (LKR)</label>
                    <input
                      id={`m5-line-cost-${index}`}
                      type="number"
                      min="0"
                      step="1"
                      className="m8-input"
                      value={line.unitCost}
                      onChange={(e) => updateLine(index, "unitCost", e.target.value)}
                      required
                    />
                  </div>
                  <button
                    type="button"
                    className="m5-btn-secondary m5-btn-danger m5-btn-sm"
                    disabled={poLines.length === 1}
                    onClick={() => setPoLines((lines) => lines.filter((_, i) => i !== index))}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>

            <div className="m5-preview-strip" style={{ justifyContent: "space-between", alignItems: "center" }}>
              <span>Estimated PO Total: <strong>{formatPrice(draftPoTotal)}</strong></span>
              <button type="submit" className="m8-btn-primary" disabled={submitting}>
                {submitting ? "Creating…" : "Create Purchase Order"}
              </button>
            </div>
          </form>
        </section>
      )}

      {selectedPo && (
        <section className="m8-card" aria-label="Purchase order details and stock receiving">
          <div className="m5-panel-header">
            <div>
              <h2 className="m8-card-title">{selectedPo.poNumber}</h2>
              <p className="m8-subtitle">{selectedPo.supplierName}</p>
            </div>
            <div className="m5-row-actions">
              {selectedPo.status === "draft" && (
                <button
                  type="button"
                  className="m5-btn-secondary m5-btn-sm"
                  disabled={submitting}
                  onClick={() => handleStatusChange(selectedPo, "ordered")}
                >
                  Mark Ordered
                </button>
              )}
              {(selectedPo.status === "draft" || selectedPo.status === "ordered") && (
                <button
                  type="button"
                  className="m5-btn-secondary m5-btn-danger m5-btn-sm"
                  disabled={submitting}
                  onClick={() => handleStatusChange(selectedPo, "cancelled")}
                >
                  Cancel PO
                </button>
              )}
              <button
                type="button"
                className="m5-btn-secondary m5-btn-sm"
                onClick={() => setSelectedPoId(null)}
              >
                <Icon name="close" size={14} /> Close
              </button>
            </div>
          </div>

          <div className="m5-detail-meta">
            <div>
              <strong>Status</strong>
              <span className={PO_STATUS_BADGE[selectedPo.status]?.className ?? "m8-badge"}>
                {PO_STATUS_BADGE[selectedPo.status]?.label ?? selectedPo.status}
              </span>
            </div>
            <div>
              <strong>Created</strong>
              <span>{formatDate(selectedPo.createdAt)}</span>
            </div>
            <div>
              <strong>Expected Delivery</strong>
              <span>{selectedPo.expectedDate ? formatDate(selectedPo.expectedDate) : "Not set"}</span>
            </div>
            <div>
              <strong>Total Cost</strong>
              <span>{formatPrice(selectedPo.totalCost)}</span>
            </div>
          </div>

          {selectedPo.notes && (
            <p className="m8-subtitle" style={{ marginBottom: 14 }}>Note: {selectedPo.notes}</p>
          )}

          <form onSubmit={handleReceiveSubmit}>
            <div className="m8-table-wrap">
              <table className="m8-table">
                <thead>
                  <tr>
                    <th>SKU</th>
                    <th>Product &amp; Variant</th>
                    <th className="m5-num">Ordered</th>
                    <th className="m5-num">Received</th>
                    <th className="m5-num">Remaining</th>
                    <th className="m5-num">Unit Cost</th>
                    <th className="m5-num">Line Total</th>
                    {(selectedPo.status === "ordered" || selectedPo.status === "partially_received") && (
                      <th className="m5-num">Receive Now</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {selectedPo.items.map((line) => {
                    const remaining = line.quantityOrdered - line.quantityReceived;
                    const canReceive =
                      selectedPo.status === "ordered" || selectedPo.status === "partially_received";
                    return (
                      <tr key={line.id}>
                        <td><span className="m5-sku">{line.sku}</span></td>
                        <td>{line.productName}</td>
                        <td className="m5-num">{line.quantityOrdered}</td>
                        <td className="m5-num">{line.quantityReceived}</td>
                        <td className="m5-num"><strong>{remaining}</strong></td>
                        <td className="m5-num">{formatPrice(line.unitCost)}</td>
                        <td className="m5-num">{formatPrice(line.quantityOrdered * line.unitCost)}</td>
                        {canReceive && (
                          <td className="m5-num">
                            {remaining > 0 ? (
                              <input
                                type="number"
                                min="0"
                                max={remaining}
                                step="1"
                                aria-label={`Receive quantity for ${line.sku}`}
                                className="m8-input m5-qty-input"
                                value={receiveInputs[line.id] ?? "0"}
                                onChange={(e) =>
                                  setReceiveInputs((prev) => ({ ...prev, [line.id]: e.target.value }))
                                }
                              />
                            ) : (
                              <span className="m8-badge status-active">Complete</span>
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {(selectedPo.status === "ordered" || selectedPo.status === "partially_received") && (
              <div style={{ marginTop: 16, display: "flex", justifyContent: "flex-end" }}>
                <button type="submit" className="m8-btn-primary" disabled={submitting}>
                  <Icon name="check" size={15} /> {submitting ? "Receiving…" : "Receive Stock"}
                </button>
              </div>
            )}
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
                placeholder="Search PO number or supplier…"
                aria-label="Search purchase orders"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="m8-select m5-filter-select"
              aria-label="Filter purchase orders by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Statuses</option>
              {Object.entries(PO_STATUS_BADGE).map(([key, meta]) => (
                <option key={key} value={key}>{meta.label}</option>
              ))}
            </select>
          </div>
          <button type="button" className="m8-btn-primary" onClick={handleOpenCreate}>
            <Icon name="plus" size={15} /> New Purchase Order
          </button>
        </div>

        <div className="m8-table-wrap">
          <table className="m8-table">
            <thead>
              <tr>
                <th>PO Number</th>
                <th>Supplier</th>
                <th>Expected</th>
                <th className="m5-num">Received / Ordered</th>
                <th className="m5-num">Total Cost</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="m5-empty">Loading purchase orders…</td></tr>
              ) : !orders.length ? (
                <tr><td colSpan={7} className="m5-empty">No purchase orders match these filters.</td></tr>
              ) : (
                orders.map((po) => {
                  const badge = PO_STATUS_BADGE[po.status] ?? { label: po.status, className: "m8-badge" };
                  return (
                    <tr key={po.id}>
                      <td><span className="m5-sku">{po.poNumber}</span></td>
                      <td><strong>{po.supplierName}</strong></td>
                      <td>{po.expectedDate ? formatDate(po.expectedDate) : "—"}</td>
                      <td className="m5-num">{po.totalReceived} / {po.totalOrdered}</td>
                      <td className="m5-num">{formatPrice(po.totalCost)}</td>
                      <td><span className={badge.className}>{badge.label}</span></td>
                      <td>
                        <button
                          type="button"
                          className="m5-btn-secondary m5-btn-sm"
                          onClick={() => openDetails(po)}
                        >
                          {po.status === "ordered" || po.status === "partially_received"
                            ? "Details / Receive"
                            : "View Details"}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
