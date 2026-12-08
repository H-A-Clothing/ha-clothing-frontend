import Icon from "../../../components/Icon";
import { formatPrice } from "../../../utils/formatters";

export default function LowStockAlertsTab({ alerts, loading, onAdjustVariant, onReorderVariant }) {
  const outCount = alerts.filter((item) => item.quantityAvailable <= 0).length;
  const lowCount = alerts.length - outCount;

  return (
    <div className="m5-split-stack">
      <div className="m5-kpi-grid">
        <article className={`m5-kpi ${outCount > 0 ? "m5-kpi--alert" : ""}`}>
          <span className="m5-kpi-label">Out Of Stock</span>
          <strong className="m5-kpi-value">{outCount}</strong>
          <span className="m5-kpi-sub">Zero available units (blocked at checkout)</span>
        </article>
        <article className="m5-kpi">
          <span className="m5-kpi-label">Low Stock Warnings</span>
          <strong className="m5-kpi-value">{lowCount}</strong>
          <span className="m5-kpi-sub">Available quantity at or below threshold</span>
        </article>
      </div>

      <section className="m8-card">
        <div className="m5-panel-header">
          <div>
            <h2 className="m8-card-title">Low-Stock &amp; Replenishment Alerts</h2>
            <p className="m8-subtitle">
              Variants where available stock has reached their configured reorder threshold.
            </p>
          </div>
        </div>

        <div className="m8-table-wrap">
          <table className="m8-table">
            <thead>
              <tr>
                <th>SKU</th>
                <th>Product &amp; Variant</th>
                <th className="m5-num">On Hand</th>
                <th className="m5-num">Reserved</th>
                <th className="m5-num">Available</th>
                <th className="m5-num">Threshold</th>
                <th className="m5-num">Shortfall</th>
                <th className="m5-num">Unit Cost</th>
                <th>Severity</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={10} className="m5-empty">Checking stock thresholds…</td></tr>
              ) : !alerts.length ? (
                <tr><td colSpan={10} className="m5-empty">All tracked variants are currently above their low-stock thresholds.</td></tr>
              ) : (
                alerts.map((item) => {
                  const isOut = item.quantityAvailable <= 0;
                  const shortfall = Math.max(0, item.lowStockThreshold - item.quantityAvailable + 1);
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
                      <td className="m5-num">{item.quantityOnHand}</td>
                      <td className="m5-num">{item.quantityReserved}</td>
                      <td className="m5-num">
                        <strong className={isOut ? "m5-delta-neg" : ""}>{item.quantityAvailable}</strong>
                      </td>
                      <td className="m5-num">{item.lowStockThreshold}</td>
                      <td className="m5-num">{shortfall}</td>
                      <td className="m5-num">{formatPrice(item.unitCost)}</td>
                      <td>
                        <span className={`m8-badge ${isOut ? "status-inactive" : "m5-badge-warn"}`}>
                          {isOut ? "Out of Stock" : "Low Stock"}
                        </span>
                      </td>
                      <td>
                        <div className="m5-row-actions">
                          <button
                            type="button"
                            className="m5-btn-secondary m5-btn-sm"
                            onClick={() => onAdjustVariant(item)}
                          >
                            <Icon name="tune" size={13} /> Adjust
                          </button>
                          <button
                            type="button"
                            className="m5-btn-secondary m5-btn-sm"
                            onClick={() => onReorderVariant(item)}
                          >
                            <Icon name="truck" size={13} /> Create PO
                          </button>
                        </div>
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
