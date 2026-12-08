import { useEffect, useState } from "react";
import Icon from "../../../components/Icon";
import { formatPrice } from "../../../utils/formatters";
import { getInventoryValuation } from "../../../api/inventory";

function downloadValuationCsv(items) {
  const headers = [
    "SKU",
    "Product",
    "Category",
    "Colour",
    "Size",
    "On Hand",
    "Reserved",
    "Available",
    "Unit Cost (LKR)",
    "Cost Value (LKR)",
    "Retail Price (LKR)",
    "Retail Value (LKR)",
  ];
  const escape = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
  const rows = items.map((item) => [
    item.sku,
    item.productName,
    item.category,
    item.colorName,
    item.size,
    item.quantityOnHand,
    item.quantityReserved,
    item.quantityAvailable,
    item.unitCost,
    item.stockValue,
    item.retailPrice,
    item.retailValue,
  ]);
  const csv = [headers, ...rows].map((row) => row.map(escape).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `ha-clothing-inventory-valuation-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export default function ValuationReportTab({ reloadToken }) {
  const [category, setCategory] = useState("");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    getInventoryValuation({ category })
      .then((data) => {
        if (!active) return;
        setReport(data);
        setError("");
      })
      .catch((err) => active && setError(err.message || "Could not load valuation report."))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [category, reloadToken]);

  const totals = report?.totals ?? {
    totalSkus: 0,
    totalUnitsOnHand: 0,
    totalUnitsAvailable: 0,
    totalCostValue: 0,
    totalRetailValue: 0,
    potentialMargin: 0,
  };
  const byCategory = report?.byCategory ?? [];
  const items = report?.items ?? [];
  const categories = report?.categories ?? [];

  return (
    <div className="m5-split-stack">
      {error && <div className="m8-alert error">{error}</div>}

      <div className="m5-kpi-grid">
        <article className="m5-kpi">
          <span className="m5-kpi-label">Total Stock Cost Value</span>
          <strong className="m5-kpi-value">{formatPrice(totals.totalCostValue)}</strong>
          <span className="m5-kpi-sub">{totals.totalUnitsOnHand} units on hand</span>
        </article>
        <article className="m5-kpi">
          <span className="m5-kpi-label">Estimated Retail Value</span>
          <strong className="m5-kpi-value">{formatPrice(totals.totalRetailValue)}</strong>
          <span className="m5-kpi-sub">{totals.totalSkus} variants valued</span>
        </article>
        <article className="m5-kpi">
          <span className="m5-kpi-label">Potential Gross Margin</span>
          <strong className="m5-kpi-value">{formatPrice(totals.potentialMargin)}</strong>
          <span className="m5-kpi-sub">Retail value minus cost value</span>
        </article>
      </div>

      <section className="m8-card">
        <div className="m5-toolbar">
          <div>
            <h2 className="m8-card-title" style={{ marginBottom: 4 }}>Category Valuation Breakdown</h2>
            <p className="m8-subtitle">Inventory cost &amp; retail valuation grouped by product category.</p>
          </div>
          <div className="m5-row-actions">
            <select
              className="m8-select m5-filter-select"
              aria-label="Filter valuation by category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <button
              type="button"
              className="m5-btn-secondary"
              disabled={!items.length}
              onClick={() => downloadValuationCsv(items)}
            >
              <Icon name="download" size={14} /> Export CSV
            </button>
          </div>
        </div>

        <div className="m8-table-wrap">
          <table className="m8-table">
            <thead>
              <tr>
                <th>Category</th>
                <th className="m5-num">Variants</th>
                <th className="m5-num">Units On Hand</th>
                <th className="m5-num">Cost Value</th>
                <th className="m5-num">Retail Value</th>
                <th className="m5-num">Margin Potential</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="m5-empty">Calculating valuation…</td></tr>
              ) : !byCategory.length ? (
                <tr><td colSpan={6} className="m5-empty">No valuation data available.</td></tr>
              ) : (
                byCategory.map((row) => (
                  <tr key={row.category}>
                    <td><strong>{row.category}</strong></td>
                    <td className="m5-num">{row.skus}</td>
                    <td className="m5-num">{row.unitsOnHand}</td>
                    <td className="m5-num">{formatPrice(row.costValue)}</td>
                    <td className="m5-num">{formatPrice(row.retailValue)}</td>
                    <td className="m5-num m5-delta-pos">{formatPrice(row.retailValue - row.costValue)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="m8-card">
        <h2 className="m8-card-title">SKU Valuation Ledger</h2>
        <div className="m8-table-wrap">
          <table className="m8-table">
            <thead>
              <tr>
                <th>SKU</th>
                <th>Product &amp; Variant</th>
                <th className="m5-num">On Hand</th>
                <th className="m5-num">Unit Cost</th>
                <th className="m5-num">Cost Value</th>
                <th className="m5-num">Retail Price</th>
                <th className="m5-num">Retail Value</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="m5-empty">Loading SKU valuation…</td></tr>
              ) : !items.length ? (
                <tr><td colSpan={7} className="m5-empty">No variants found.</td></tr>
              ) : (
                items.map((item) => (
                  <tr key={item.variantId}>
                    <td><span className="m5-sku">{item.sku}</span></td>
                    <td>{item.productName} ({item.colorName} · {item.size})</td>
                    <td className="m5-num">{item.quantityOnHand}</td>
                    <td className="m5-num">{formatPrice(item.unitCost)}</td>
                    <td className="m5-num"><strong>{formatPrice(item.stockValue)}</strong></td>
                    <td className="m5-num">{formatPrice(item.retailPrice)}</td>
                    <td className="m5-num">{formatPrice(item.retailValue)}</td>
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
