import { useEffect, useState } from "react";
import Icon from "../../../components/Icon";
import { formatDate } from "../../../utils/formatters";
import { listStockMovements } from "../../../api/inventory";

const MOVEMENT_BADGE = {
  stock_in: { label: "Stock In", className: "m8-badge status-active" },
  stock_out: { label: "Stock Out", className: "m8-badge status-inactive" },
  reservation: { label: "Reserved", className: "m8-badge m5-badge-warn" },
  release: { label: "Released", className: "m8-badge" },
  sale: { label: "Sale", className: "m8-badge" },
  return: { label: "Return", className: "m8-badge status-active" },
  adjustment: { label: "Adjustment", className: "m8-badge m5-badge-neutral" },
};

const PAGE_SIZE = 10;

export default function StockMovementsTab({ reloadToken }) {
  const [movements, setMovements] = useState([]);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    listStockMovements({ search, type })
      .then((data) => {
        if (!active) return;
        setMovements(Array.isArray(data) ? data : []);
        setError("");
      })
      .catch((err) => active && setError(err.message || "Could not load stock movements."))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [search, type, reloadToken]);

  useEffect(() => {
    setPage(1);
  }, [search, type]);

  const totalPages = Math.max(1, Math.ceil(movements.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const rows = movements.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <section className="m8-card">
      <div className="m5-panel-header">
        <div>
          <h2 className="m8-card-title">Stock Movement Audit Log</h2>
          <p className="m8-subtitle">Every stock-in, stock-out, checkout reservation, sale, and count adjustment.</p>
        </div>
      </div>

      {error && <div className="m8-alert error">{error}</div>}

      <div className="m5-toolbar">
        <div className="m5-filters">
          <div className="m5-search-box">
            <Icon name="search" size={16} className="m5-search-icon" />
            <input
              type="search"
              className="m8-input"
              placeholder="Search SKU, product, or note…"
              aria-label="Search stock movements"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="m8-select m5-filter-select"
            aria-label="Filter by movement type"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="">All Movement Types</option>
            {Object.entries(MOVEMENT_BADGE).map(([key, meta]) => (
              <option key={key} value={key}>{meta.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="m8-table-wrap">
        <table className="m8-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>SKU</th>
              <th>Product</th>
              <th>Type</th>
              <th className="m5-num">Change</th>
              <th>Reference</th>
              <th>Note</th>
              <th>By</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} className="m5-empty">Loading movement history…</td></tr>
            ) : !rows.length ? (
              <tr><td colSpan={8} className="m5-empty">No stock movements recorded for these filters.</td></tr>
            ) : (
              rows.map((row) => {
                const badge = MOVEMENT_BADGE[row.type] ?? { label: row.type, className: "m8-badge" };
                const refLabel = row.referenceType
                  ? row.referenceId
                    ? `${row.referenceType} #${row.referenceId}`
                    : row.referenceType
                  : "—";
                return (
                  <tr key={row.id}>
                    <td style={{ whiteSpace: "nowrap" }}>{formatDate(row.createdAt)}</td>
                    <td><span className="m5-sku">{row.sku}</span></td>
                    <td>{row.productName}</td>
                    <td><span className={badge.className}>{badge.label}</span></td>
                    <td className="m5-num">
                      <span className={row.quantityChange > 0 ? "m5-delta-pos" : "m5-delta-neg"}>
                        {row.quantityChange > 0 ? `+${row.quantityChange}` : row.quantityChange}
                      </span>
                    </td>
                    <td>{refLabel}</td>
                    <td>{row.note || "—"}</td>
                    <td>{row.createdBy || "System"}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="m5-pagination">
          <span>Page {safePage} of {totalPages} ({movements.length} movements)</span>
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
  );
}
