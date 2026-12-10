import { useEffect, useState } from "react";
import {
  downloadAnalyticsPdfReport,
  downloadSalesReportCsv,
  fetchAnalyticsDashboard,
} from "../../../api/analytics";
import "../admin.css";

function formatMoney(val) {
  const num = Number(val || 0);
  return `LKR ${num.toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function getDateRangeError({ from, to }) {
  if (!from || !to) {
    return "Select both From Date and To Date.";
  }
  if (from > to) {
    return "From Date cannot be later than To Date.";
  }
  return "";
}

function getColomboDate(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Colombo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const dateParts = Object.fromEntries(
    parts.map(({ type, value }) => [type, value]),
  );
  return `${dateParts.year}-${dateParts.month}-${dateParts.day}`;
}

function getDateRangeForDays(days) {
  const to = getColomboDate();
  const fromDate = new Date(`${to}T00:00:00.000Z`);
  fromDate.setUTCDate(fromDate.getUTCDate() - days + 1);
  return { from: fromDate.toISOString().slice(0, 10), to };
}

function getCurrentMonthRange() {
  const to = getColomboDate();
  return { from: `${to.slice(0, 7)}-01`, to };
}

export default function AnalyticsDashboardPage() {
  const [filters, setFilters] = useState(() => getDateRangeForDays(30));
  const [dateError, setDateError] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");

  async function loadDashboard(activeFilters = filters) {
    const validationMsg = getDateRangeError(activeFilters);
    if (validationMsg) {
      setDateError(validationMsg);
      setLoading(false);
      return;
    }

    setDateError("");
    setLoading(true);
    setError("");
    try {
      const result = await fetchAnalyticsDashboard(activeFilters);
      setData(result);
      if (result?.range) {
        setFilters({ from: result.range.from, to: result.range.to });
      }
    } catch (requestError) {
      setError(
        requestError.message || "Unable to load analytics for this date range.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard(filters);
  }, []);

  function handleDateChange(field, value) {
    const next = { ...filters, [field]: value };
    setFilters(next);
    setDateError(getDateRangeError(next));
  }

  function handleApplyFilter(e) {
    e.preventDefault();
    loadDashboard(filters);
  }

  function applyQuickPreset(next) {
    setFilters(next);
    setDateError("");
    loadDashboard(next);
  }

  async function handleExportCsv() {
    const validationMsg = getDateRangeError(filters);
    if (validationMsg) {
      setDateError(validationMsg);
      return;
    }
    setExporting(true);
    setError("");
    try {
      await downloadSalesReportCsv(filters);
    } catch (err) {
      setError(err.message || "Failed to download CSV report");
    } finally {
      setExporting(false);
    }
  }

  function handleExportPdf() {
    if (!data || dateError) return;
    downloadAnalyticsPdfReport(data);
  }

  const overview = data?.overview || {};
  const hasNoSalesInValidRange =
    !loading && !dateError && data && overview.total_orders === 0;

  return (
    <div className="m8-admin-page">
      <header className="m8-page-header">
        <div>
          <p className="m8-eyebrow">Financial Performance</p>
          <h1 className="m8-title">Analytics Dashboard</h1>
          <p className="m8-subtitle">
            Review order status, top-selling products, and revenue by category.
          </p>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
          <button
            type="button"
            className="m8-btn-primary"
            onClick={handleExportPdf}
            disabled={loading || !data || Boolean(dateError)}
          >
            Export PDF Report
          </button>
          <button
            type="button"
            className="m8-btn-primary"
            style={{
              background: "var(--color-surface)",
              color: "var(--color-ink)",
            }}
            onClick={handleExportCsv}
            disabled={exporting || loading || Boolean(dateError)}
          >
            {exporting ? "Exporting..." : "Export CSV"}
          </button>
        </div>
      </header>

      <form
        onSubmit={handleApplyFilter}
        className="m8-card"
        style={{
          marginBottom: "24px",
          display: "flex",
          flexWrap: "wrap",
          gap: "16px",
          alignItems: "flex-end",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "16px",
            alignItems: "flex-end",
          }}
        >
          <div>
            <label className="m8-label" htmlFor="filter-from">
              From Date
            </label>
            <input
              id="filter-from"
              type="date"
              className="m8-input"
              style={
                dateError
                  ? {
                      borderColor: "var(--color-danger)",
                      background: "#fff9fa",
                    }
                  : undefined
              }
              value={filters.from}
              onChange={(e) => handleDateChange("from", e.target.value)}
            />
          </div>

          <div>
            <label className="m8-label" htmlFor="filter-to">
              To Date
            </label>
            <input
              id="filter-to"
              type="date"
              className="m8-input"
              style={
                dateError
                  ? {
                      borderColor: "var(--color-danger)",
                      background: "#fff9fa",
                    }
                  : undefined
              }
              value={filters.to}
              onChange={(e) => handleDateChange("to", e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="m8-btn-primary"
            disabled={loading || Boolean(dateError)}
          >
            Apply Range
          </button>

          {dateError && (
            <div
              role="alert"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                height: "42px",
                padding: "0 14px",
                background: "#fdf4f5",
                color: "var(--color-danger)",
                border: "1px solid #ecc6ca",
                borderLeft: "3px solid var(--color-danger)",
                borderRadius: "var(--radius)",
                fontSize: "13px",
                fontWeight: 500,
                whiteSpace: "nowrap",
              }}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ flexShrink: 0 }}
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span>{dateError}</span>
            </div>
          )}

          {hasNoSalesInValidRange && (
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                height: "42px",
                padding: "0 14px",
                background: "var(--color-bg-soft)",
                color: "var(--color-text-muted)",
                border: "1px solid var(--color-border)",
                borderRadius: "var(--radius)",
                fontSize: "13px",
                whiteSpace: "nowrap",
              }}
            >
              <span>No orders recorded in this date range.</span>
            </div>
          )}
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
          <button
            type="button"
            className="m8-tab"
            onClick={() => applyQuickPreset(getDateRangeForDays(30))}
          >
            Last 30 Days
          </button>
          <button
            type="button"
            className="m8-tab"
            onClick={() => applyQuickPreset(getDateRangeForDays(7))}
          >
            Last 7 Days
          </button>
          <button
            type="button"
            className="m8-tab"
            onClick={() => applyQuickPreset(getDateRangeForDays(14))}
          >
            Last 14 Days
          </button>
          <button
            type="button"
            className="m8-tab"
            onClick={() => applyQuickPreset(getCurrentMonthRange())}
          >
            This Month
          </button>
        </div>
      </form>

      {error && <div className="m8-alert error">{error}</div>}

      {loading ? (
        <p>Loading analytics...</p>
      ) : (
        <>
          <section className="m8-card" style={{ marginBottom: "28px" }}>
            <h2 className="m8-card-title">Orders by Status</h2>
            <div className="m8-table-wrap">
              <table className="m8-table">
                <thead>
                  <tr>
                    <th>Status</th>
                    <th>Orders</th>
                    <th>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {(data?.statusBreakdown || []).length === 0 ? (
                    <tr>
                      <td colSpan="3">No orders found in this period.</td>
                    </tr>
                  ) : (
                    data.statusBreakdown.map((row) => (
                      <tr key={row.status}>
                        <td>
                          <span className="m8-badge">
                            {row.status.replace("_", " ")}
                          </span>
                        </td>
                        <td>{row.count}</td>
                        <td>{formatMoney(row.total_amount)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <div className="m8-grid-2">
            <section className="m8-card">
              <h2 className="m8-card-title">Top-Selling Products</h2>
              <div className="m8-table-wrap">
                <table className="m8-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Category</th>
                      <th>Units Sold</th>
                      <th>Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data?.topProducts || []).length === 0 ? (
                      <tr>
                        <td colSpan="4">No product sales recorded yet.</td>
                      </tr>
                    ) : (
                      data.topProducts.map((item) => (
                        <tr key={`${item.product_id}-${item.product_name}`}>
                          <td>
                            <strong>{item.product_name}</strong>
                          </td>
                          <td>{item.category_name}</td>
                          <td>{item.units_sold}</td>
                          <td>{formatMoney(item.revenue)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="m8-card">
              <h2 className="m8-card-title">Revenue by Category</h2>
              <div className="m8-table-wrap">
                <table className="m8-table">
                  <thead>
                    <tr>
                      <th>Category</th>
                      <th>Units</th>
                      <th>Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data?.categorySales || []).length === 0 ? (
                      <tr>
                        <td colSpan="3">No category sales data available.</td>
                      </tr>
                    ) : (
                      data.categorySales.map((cat) => (
                        <tr key={cat.category_name}>
                          <td>
                            <strong>{cat.category_name}</strong>
                          </td>
                          <td>{cat.units_sold}</td>
                          <td>{formatMoney(cat.revenue)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
