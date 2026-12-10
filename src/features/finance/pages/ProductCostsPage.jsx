import { useEffect, useMemo, useState } from "react";
import Icon from "../../../components/Icon";
import dashboardStyles from "../../admin/pages/AdminDashboard.module.css";
import { getProductProfitabilityReport } from "../../../api/finance";

const PAGE_SIZE = 10;
const API_PAGE_SIZE = 100;

async function loadProductReport(params) {
  const firstPage = await getProductProfitabilityReport({ ...params, page: 1, limit: API_PAGE_SIZE });
  const report = firstPage.data;
  const pageCount = Math.ceil((report.meta?.total ?? report.rows.length) / API_PAGE_SIZE);
  const remainingPages = await Promise.all(Array.from({ length: Math.max(0, pageCount - 1) }, (_, index) =>
    getProductProfitabilityReport({ ...params, page: index + 2, limit: API_PAGE_SIZE })
  ));
  return { ...report, rows: [...report.rows, ...remainingPages.flatMap((response) => response.data.rows)] };
}

function dateRange(period) {
  const today = new Date();
  const to = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  let from;
  if (period === "Weekly") {
    from = new Date(to);
    from.setDate(from.getDate() - ((from.getDay() + 6) % 7));
  } else if (period === "Quarterly") {
    from = new Date(to.getFullYear(), Math.floor(to.getMonth() / 3) * 3, 1);
  } else {
    from = new Date(to.getFullYear(), to.getMonth(), 1);
  }
  const format = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  return { from: format(from), to: format(to) };
}

function money(value, currency = "LKR") {
  if (value === null || value === undefined || value === "") return "—";
  return new Intl.NumberFormat("en-LK", { style: "currency", currency, minimumFractionDigits: 2 }).format(Number(value));
}

function formatNumber(value) {
  return Number(value ?? 0).toLocaleString("en-LK");
}

function marginPercent(value) {
  return value === null || value === undefined || !Number.isFinite(Number(value)) ? "—" : `${Number(value).toFixed(1)}%`;
}

function exportCsv(products, currency) {
  const rows = [
    ["Product", "SKU", "Category", "Units Sold", `Revenue (${currency})`, `COGS (${currency})`, `Profit (${currency})`, "Gross Margin"],
    ...products.map((product) => [product.product_name, product.sku ?? "", product.category ?? "", product.units, product.revenue, product.cogs, product.profit, marginPercent(product.marginPct)]),
  ];
  const csv = rows.map((row) => row.map((value) => `"${String(value ?? "").replaceAll('"', '""')}"`).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "ha-product-costs.csv";
  anchor.click();
  URL.revokeObjectURL(url);
}

export default function ProductCostsPage() {
  const [period, setPeriod] = useState("Monthly");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All categories");
  const [page, setPage] = useState(1);
  const [selectedKey, setSelectedKey] = useState("");
  const range = useMemo(() => dateRange(period), [period]);

  useEffect(() => {
    let current = true;
    const timer = setTimeout(() => {
      setLoading(true);
      setError("");
      setReport(null);
      loadProductReport({ ...range, view: "product", search: search.trim() })
        .then((response) => {
          if (current) {
            setReport(response);
            setPage(1);
            setSelectedKey("");
          }
        })
        .catch((requestError) => { if (current) setError(requestError.message || "Could not load product cost data."); })
        .finally(() => { if (current) setLoading(false); });
    }, search ? 250 : 0);
    return () => { current = false; clearTimeout(timer); };
  }, [range, search]);

  const products = report?.rows ?? [];
  const categories = useMemo(() => [...new Set(products.map((product) => product.category).filter(Boolean))].sort(), [products]);
  const filteredProducts = useMemo(() => products.filter((product) => category === "All categories" || product.category === category), [products, category]);
  const pageCount = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const visibleProducts = filteredProducts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const selectedProduct = filteredProducts.find((product) => `${product.product_id ?? product.product_name}-${product.variant_id ?? "product"}` === selectedKey) ?? visibleProducts[0] ?? filteredProducts[0] ?? null;
  const currency = report?.currency ?? "LKR";
  const summary = report?.summary;
  const quarter = Math.floor(new Date().getMonth() / 3) + 1;
  const onExport = () => exportCsv(filteredProducts, currency);

  return <main className={`${dashboardStyles.dashboard} expense-content reference-expense-page product-costs-page`}>
    <div className="reference-heading product-costs-heading">
      <div className="reference-title-block">
        <div className="reference-eyebrow"><span>H&amp;A · Finance</span><i/> Product costs</div>
        <h1>Product Cost Management</h1>
        <p>Review product revenue, cost of goods, and gross margins from recorded sales.</p>
      </div>
      <div className="reference-heading-actions">
        <div className="period-control" aria-label="Filter product costs by period">
          {["Weekly", "Monthly", "Quarterly"].map((value) => <button type="button" aria-pressed={period === value} className={period === value ? "is-selected" : ""} onClick={() => { setPeriod(value); setPage(1); }} key={value}>{value === "Quarterly" ? `Q${quarter}` : value}</button>)}
        </div>
        <button type="button" className="expense-button export-button" onClick={onExport} disabled={!filteredProducts.length || loading}><Icon name="arrowUpRight" size={14}/> Export CSV</button>
      </div>
    </div>

    {error && <div className="expense-error" role="alert">{error}</div>}

    <section className="expense-kpis product-cost-kpis" aria-label="Product cost summary">
      <article className="expense-kpi"><div className="kpi-label">Product revenue</div><strong>{money(summary?.totalRevenue?.current, currency)}</strong><small><i>{period === "Quarterly" ? `Q${quarter}` : period}</i> Recorded sales</small></article>
      <article className="expense-kpi"><div className="kpi-label">Total COGS</div><strong>{money(summary?.totalCogs, currency)}</strong><small>Cost of goods sold</small></article>
      <article className="expense-kpi"><div className="kpi-label">Gross product profit</div><strong>{money(summary?.grossProfit, currency)}</strong><small>{marginPercent(summary?.averageMarginPct)} average margin</small></article>
      <article className="expense-kpi"><div className="kpi-label">Products with sales</div><strong>{report ? formatNumber(report.meta?.total) : "—"}</strong><small><i>{report ? formatNumber(report.missingCostCount) : "—"} missing</i> unit cost records</small></article>
    </section>

    <section className="expense-journal reference-ledger product-cost-ledger" aria-label="Product cost ledger">
      <div className="reference-ledger-heading">
        <div><h2>Product cost ledger</h2><p>Cost and margin totals from sold order items</p></div>
        <div className="ledger-actions product-cost-filters">
          <div className="ledger-categories" aria-label="Filter by product category">
            <button type="button" className={category === "All categories" ? "is-selected" : ""} aria-pressed={category === "All categories"} onClick={() => { setCategory("All categories"); setPage(1); }}>All categories</button>
            {categories.map((name) => <button type="button" className={category === name ? "is-selected" : ""} aria-pressed={category === name} onClick={() => { setCategory(name); setPage(1); }} key={name}>{name}</button>)}
          </div>
        </div>
      </div>
      <div className="ledger-tools product-cost-tools">
        <label className="ledger-search"><Icon name="search" size={15}/><input value={search} onChange={(event) => { setSearch(event.target.value); setCategory("All categories"); setPage(1); }} placeholder="Search product or SKU" aria-label="Search products or SKUs"/></label>
        <span>{range.from} – {range.to}</span>
      </div>
      <div className="ledger-rule"/>
      <div className="expense-table-wrap product-cost-table-wrap">
        <table className="expense-table reference-table product-cost-table">
          <thead><tr><th>Product / SKU</th><th>Category</th><th>Units sold</th><th>Revenue</th><th>COGS</th><th>Gross profit</th><th>Margin</th></tr></thead>
          <tbody>
            {visibleProducts.map((product) => {
              const key = `${product.product_id ?? product.product_name}-${product.variant_id ?? "product"}`;
              return <tr key={key} className={key === selectedKey ? "is-selected" : ""}>
              <td><button type="button" className="product-cost-select" onClick={() => setSelectedKey(key)} aria-pressed={key === selectedKey}><strong className="vendor-name">{product.product_name}</strong>{product.sku && <small className="expense-reference">{product.sku}</small>}</button></td>
              <td>{product.category || "Uncategorized"}</td>
              <td>{formatNumber(product.units)}</td>
              <td className="cost-number">{money(product.revenue, currency)}</td>
              <td className="cost-number">{money(product.cogs, currency)}</td>
              <td className="expense-amount">{money(product.profit, currency)}</td>
              <td className="cost-margin">{marginPercent(product.marginPct)}</td>
            </tr>;
            })}
          </tbody>
        </table>
        {loading && <div className="expense-empty">Loading product costs…</div>}
        {!loading && !error && !visibleProducts.length && <div className="expense-empty">No product sales match this period and filters.</div>}
      </div>
      <div className="journal-footer">
        <span>Showing {visibleProducts.length} of {filteredProducts.length} products</span>
        <div aria-label="Product cost pages">
          <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page <= 1 || loading}>Previous</button>
          <span className="page-selected">{page} / {pageCount}</span>
          <button type="button" onClick={() => setPage((current) => Math.min(pageCount, current + 1))} disabled={page >= pageCount || loading}>Next</button>
        </div>
      </div>
    </section>

    {selectedProduct && <aside className="expense-journal product-cost-detail" aria-label="Selected product cost details">
      <div className="journal-heading"><h2>{selectedProduct.product_name}</h2>{selectedProduct.sku && <span className="quarter-tag">{selectedProduct.sku}</span>}</div>
      <div className="product-cost-detail-grid">
        <div><span>Category</span><strong>{selectedProduct.category || "Uncategorized"}</strong></div>
        <div><span>Units sold</span><strong>{formatNumber(selectedProduct.units)}</strong></div>
        <div><span>Average unit cost</span><strong>{money(Number(selectedProduct.cogs || 0) / (Number(selectedProduct.units) || 1), currency)}</strong></div>
        <div><span>Gross margin</span><strong className="cost-margin">{marginPercent(selectedProduct.marginPct)}</strong></div>
      </div>
      <p className="product-cost-data-note">Figures are calculated from recorded sales for the selected period. Cost revision history is not available from the current API.</p>
    </aside>}
    <footer className="expense-footer"><span>H&amp;A Clothing · Finance</span><span>Financial Management</span></footer>
  </main>;
}
