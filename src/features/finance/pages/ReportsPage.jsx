import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../../../components/Icon";
import {
  getProfitLossReport,
  getProductProfitabilityReport,
  getSalesReport,
} from "../../../api/finance";

const REPORT_TABS = [
  { id: "profit-loss", label: "Monthly Profit & Loss" },
  { id: "sales", label: "Sales Report" },
  { id: "profitability", label: "Product Profitability" },
];

const LKR_FORMATTER = new Intl.NumberFormat("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const NUMBER_FORMATTER = new Intl.NumberFormat("en-LK");

function money(value, { parentheses = false } = {}) {
  if (value === null || value === undefined || value === "") return "—";
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";
  const formatted = `LKR ${LKR_FORMATTER.format(Math.abs(amount))}`;
  return amount < 0 ? (parentheses ? `(${formatted})` : `-${formatted}`) : formatted;
}

function percentage(value) {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) return "—";
  return `${Number(value) > 0 ? "+" : ""}${Number(value).toFixed(1)}%`;
}

function localDateParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Colombo", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(date);
  return Object.fromEntries(parts.map(({ type, value }) => [type, value]));
}

function isoDate(date) {
  return date.toISOString().slice(0, 10);
}

function getPeriodParams(period) {
  const today = localDateParts();
  const currentDate = new Date(Date.UTC(Number(today.year), Number(today.month) - 1, Number(today.day)));
  if (period === "Monthly") return { month: `${today.year}-${today.month}` };

  let start;
  if (period === "Weekly") {
    start = new Date(currentDate);
    start.setUTCDate(start.getUTCDate() - 6);
  } else {
    const quarterStartMonth = Math.floor((Number(today.month) - 1) / 3) * 3;
    start = new Date(Date.UTC(Number(today.year), quarterStartMonth, 1));
  }
  return { from: isoDate(start), to: isoDate(currentDate) };
}

function getPeriodLabel(period) {
  const today = localDateParts();
  if (period === "Monthly") return `${today.year}-${today.month}`;
  if (period === "Weekly") return "Last 7 days";
  return `Q${Math.floor((Number(today.month) - 1) / 3) + 1} ${today.year} to date`;
}

function changeTone(current, changePct) {
  if (changePct === null || changePct === undefined) return "";
  const isExpense = Number(current) < 0;
  const isIncrease = Number(changePct) > 0;
  return isExpense ? (isIncrease ? " is-cost" : " is-good") : (isIncrease ? " is-good" : " is-cost");
}

function MetricCard({ label, value, badge, detail, badgeTone = "positive", valueClass = "" }) {
  return <article className="expense-kpi report-metric-card">
    <div className="report-metric-heading"><span className="kpi-label">{label}</span>{badge && <span className={`report-metric-badge ${badgeTone}`}>{badge}</span>}</div>
    <strong className={valueClass}>{value}</strong><small>{detail}</small>
  </article>;
}

function ReportTabs({ active, onChange }) {
  return <nav className="report-tabs ledger-categories" aria-label="Financial reports">{REPORT_TABS.map((tab) => <button type="button" key={tab.id} className={active === tab.id ? "is-selected" : ""} aria-current={active === tab.id ? "page" : undefined} onClick={() => onChange(tab.id)}>{tab.label}</button>)}</nav>;
}

function ReportState({ loading, error, emptyMessage, hasRows, colSpan }) {
  if (loading) return <tr><td colSpan={colSpan} className="report-empty">Loading report data…</td></tr>;
  if (error) return <tr><td colSpan={colSpan} className="report-empty">Report data could not be loaded.</td></tr>;
  if (!hasRows) return <tr><td colSpan={colSpan} className="report-empty">{emptyMessage}</td></tr>;
  return null;
}

function ProfitLossReport({ data, loading, error, periodLabel }) {
  const lines = data?.lines ?? [];
  const expenseKeys = new Set(["marketing", "delivery", "packaging", "fuel_travel", "store_costs", "other"]);
  const summary = data?.summary;
  const rows = [];
  for (const line of lines) {
    if (expenseKeys.has(line.key) && !rows.some((row) => row.key === "expensesHeading")) {
      rows.push({ key: "expensesHeading", label: "Operating Expenses", kind: "group" });
    }
    rows.push({ ...line, kind: line.key === "netProfit" ? "final" : ["netRevenue", "grossProfit"].includes(line.key) ? "total" : expenseKeys.has(line.key) || line.key === "discounts" || line.key === "cogs" || line.key === "paymentFees" ? "child" : "normal" });
  }

  return <>
    <section className="expense-kpis report-kpis" aria-label="Profit and loss summary">
      <MetricCard label="Net Revenue" value={money(summary?.netRevenue?.current)} badge={percentage(summary?.netRevenue?.changePct)} detail={`vs ${money(summary?.netRevenue?.previous)} prev. period`} />
      <MetricCard label="Gross Profit" value={money(summary?.grossProfit?.current)} badge={percentage(summary?.grossProfit?.changePct)} detail={`${percentage(summary?.grossProfit?.marginPct)} margin · vs ${money(summary?.grossProfit?.previous)}`} />
      <MetricCard label="Operating Expenses" value={money(summary?.operatingExpenses?.current)} badge={percentage(summary?.operatingExpenses?.changePct)} badgeTone="warning" detail={`vs ${money(summary?.operatingExpenses?.previous)} prev. period`} />
      <MetricCard label={'Net Profit ("What\'s left")'} value={money(summary?.netProfit?.current)} badge={percentage(summary?.netProfit?.changePct)} detail={`${percentage(summary?.netProfit?.marginPct)} net · vs ${money(summary?.netProfit?.previous)}`} />
    </section>
    <section className="report-card report-statement-card">
      <header className="report-card-heading"><div><span className="report-eyebrow">Statement of Operations</span><h2>Monthly Profit &amp; Loss Waterfall</h2></div><div className="report-period-meta"><span>{periodLabel}</span><small>Currency: {data?.currency ?? "LKR"}</small></div></header>
      <div className="report-table-scroll"><table className="report-table pnl-table"><thead><tr><th>Line Item</th><th>Current Period</th><th>Previous Period</th><th>% Change</th><th>Drill-down</th></tr></thead><tbody>
        {loading || error || rows.length === 0 ? <ReportState loading={loading} error={error} hasRows={false} colSpan={5} emptyMessage="No profit and loss lines for this period."/> : rows.map((row) => {
          const drilldown = row.drilldown?.type;
          const link = drilldown === "expenses" ? <Link to="/admin/finance/expenses">View Expenses →</Link>
            : drilldown === "costs" ? <Link to="/admin/finance/product-costs">View Costs →</Link>
              : drilldown === "profitability" ? <Link to="/admin/finance/reports">View Profitability →</Link>
                : drilldown === "orders" ? <span>View Orders →</span> : null;
          return <tr className={`pnl-${row.kind}`} key={row.key}>
            <td>{row.kind === "child" ? <span className="pnl-indent">– </span> : row.kind === "total" || row.kind === "final" ? <span className="pnl-indent">= </span> : null}{row.label}</td>
            <td className="report-number">{row.current === undefined ? "" : money(row.current, { parentheses: true })}</td>
            <td className="report-number">{row.previous === undefined ? "" : money(row.previous, { parentheses: true })}</td>
            <td className={`report-change${changeTone(row.current, row.changePct)}`}>{row.changePct === undefined ? "" : percentage(row.changePct)}</td>
            <td>{link}</td>
          </tr>;
        })}
      </tbody></table></div>
    </section>
  </>;
}

function MixCard({ eyebrow, title, items, loading, emptyMessage }) {
  return <section className="report-card report-mix-card"><span className="report-eyebrow">{eyebrow}</span><h2>{title}</h2>
    {loading ? <p className="report-empty">Loading…</p> : !items.length ? <p className="report-empty">{emptyMessage}</p> : <div className="report-mix-list">{items.map((item, index) => <div className="report-mix-item" key={item.label}><div><span>{item.label}</span><strong>{money(item.value)}<small> ({percentage(item.share).replace("+", "")})</small></strong></div><div className="report-mix-track"><i style={{ width: `${Math.max(0, Math.min(100, Number(item.share) || 0))}%`, opacity: 1 - index * .1 }}/></div></div>)}</div>}
  </section>;
}

function SalesReport({ data, loading, error, periodLabel }) {
  const summary = data?.summary;
  const rows = data?.rows ?? [];
  const orderCount = summary?.orderCount;
  const categories = (data?.byCategory ?? []).map((row) => ({ label: row.category ?? "Uncategorized", value: row.amount, share: row.sharePct }));
  const methods = (data?.byPaymentMethod ?? []).map((row) => ({ label: row.method ?? "Unknown", value: row.amount, share: row.sharePct }));
  return <>
    <section className="expense-kpis report-kpis" aria-label="Sales summary">
      <MetricCard label="Gross Revenue" value={money(summary?.grossRevenue?.current)} badge={percentage(summary?.grossRevenue?.changePct)} detail={`vs ${money(summary?.grossRevenue?.previous)} prev. period`} />
      <MetricCard label="Order Count" value={orderCount?.current == null ? "—" : NUMBER_FORMATTER.format(orderCount.current)} badge={percentage(orderCount?.changePct)} detail={`vs ${orderCount?.previous == null ? "—" : NUMBER_FORMATTER.format(orderCount.previous)} prev. period`} />
      <MetricCard label="Average Order Value" value={money(summary?.averageOrderValue?.current)} badge={percentage(summary?.averageOrderValue?.changePct)} detail={`vs ${money(summary?.averageOrderValue?.previous)} prev. period`} />
      <MetricCard label="Top Channel" value={summary?.topChannel?.name ?? "Unavailable"} badge={summary?.topChannel?.sharePct == null ? null : `${percentage(summary.topChannel.sharePct)} Share`} badgeTone="subtle" valueClass="report-channel-value" detail={summary?.topChannel?.amount ? `${percentage(summary.topChannel.sharePct)} · ${money(summary.topChannel.amount)}` : "Channel data is not available"} />
    </section>
    <section className="report-card report-sales-card">
      <header className="report-card-heading"><div><span className="report-eyebrow">Sales Ledger</span><h2>{data?.granularity === "month" ? "Monthly Sales Summary" : "Daily Sales Summary"}</h2></div><span className="report-period-meta">{periodLabel}</span></header>
      <div className="report-table-scroll"><table className="report-table sales-table"><thead><tr><th>Date</th><th>Orders</th><th>Gross Sales</th><th>Discounts</th><th>Net Revenue</th><th>AOV</th></tr></thead><tbody>
        {loading || error || !rows.length ? <ReportState loading={loading} error={error} hasRows={rows.length > 0} colSpan={6} emptyMessage="No sales recorded for this period."/> : rows.map((row) => <tr key={row.date}><td>{row.date}</td><td className="report-number">{NUMBER_FORMATTER.format(row.orders)}</td><td className="report-number">{money(row.grossSales)}</td><td className="report-number report-muted-number">{money(-Number(row.discounts), { parentheses: true })}</td><td className="report-number report-strong-number">{money(row.netRevenue)}</td><td className="report-number report-muted-number">{money(row.aov)}</td></tr>)}
      </tbody></table></div>
    </section>
    <div className="report-mix-grid"><MixCard eyebrow="Merchandising" title="Breakdown by Category" items={categories} loading={loading} emptyMessage="No category sales for this period."/><MixCard eyebrow="Tender Mix" title="Breakdown by Payment Method" items={methods} loading={loading} emptyMessage="No payment breakdown for this period."/></div>
  </>;
}

function lotStatusClass(status) {
  if (status === "loss_maker") return "loss";
  if (status === "low_stock") return "low";
  if (status === "sold_out") return "sold";
  return "active";
}

function ProductProfitabilityReport({ data, loading, error, periodLabel, view, onViewChange, search, onSearchChange, page, onPageChange }) {
  const summary = data?.summary;
  const rows = data?.rows ?? [];
  const isLotView = view === "lot";
  const total = Number(data?.meta?.total ?? 0);
  const pageLimit = Number(data?.meta?.limit ?? 0);
  return <>
    <section className="expense-kpis report-kpis" aria-label="Product profitability summary">
      <MetricCard label="Total Product Revenue" value={money(summary?.totalRevenue?.current)} badge={percentage(summary?.totalRevenue?.changePct)} detail={`vs ${money(summary?.totalRevenue?.previous)} prev. period`} />
      <MetricCard label="Total COGS" value={money(summary?.totalCogs)} badge={percentage(summary?.cogsPct)} badgeTone="subtle" detail={`${percentage(summary?.cogsPct)} of revenue`} />
      <MetricCard label="Gross Product Profit" value={money(summary?.grossProfit)} badge={percentage(summary?.averageMarginPct)} detail={`${percentage(summary?.averageMarginPct)} average margin`} />
      <MetricCard label="Loss-Makers Flagged" value={summary ? `${NUMBER_FORMATTER.format(summary.lossMakerCount)} products` : "—"} badge={summary?.lossMakerCount ? "Needs Review" : null} badgeTone="negative" detail={summary?.lossMakerCount ? "Negative margin detected" : "No loss-makers reported"} />
    </section>
    <div className="report-lot-controls"><div>
      <select aria-label="Choose profitability view" value={view} onChange={(event) => onViewChange(event.target.value)}><option value="product">Products</option><option value="lot">Production lots</option></select>
      <label className="ledger-search"><Icon name="search" size={16}/><input value={search} onChange={(event) => onSearchChange(event.target.value)} placeholder="Search product, SKU, or lot…" aria-label="Search product, SKU, or lot"/></label>
    </div></div>
    <section className="report-card report-lot-card"><header className="report-card-heading"><div><span className="report-eyebrow">{isLotView ? "Lot Tracking" : "Product Analysis"}</span><h2>{isLotView ? "Production Lot Inventory & Sell-Through" : "Product & Variant Profitability"}</h2></div><small>{data ? `${total} ${isLotView ? "lots" : "products"} · ${periodLabel}` : periodLabel}</small></header>
      {isLotView && data?.gaps?.some((gap) => gap.includes("purchase-order tables")) && <div className="report-data-note"><Icon name="info" size={14}/> Lot records aren’t available because purchase-order tables are not present in the current database schema.</div>}
      <div className="report-table-scroll"><table className={`report-table ${isLotView ? "lot-table" : "lot-table product-profit-table"}`}><thead>{isLotView ? <tr><th>Lot &amp; Product</th><th>Received Date / Country</th><th>Pieces Bought</th><th>Pieces Sold</th><th>Remaining</th><th>Unit Cost</th><th>Lot Revenue</th><th>Lot Profit</th><th>Sell-Through</th><th>Status</th></tr> : <tr><th>Product / SKU</th><th>Category</th><th>Units Sold</th><th>Revenue</th><th>COGS</th><th>Gross Profit</th><th>Margin</th><th>Review</th></tr>}</thead><tbody>
        {loading || error || !rows.length ? <ReportState loading={loading} error={error} hasRows={rows.length > 0} colSpan={isLotView ? 10 : 8} emptyMessage={isLotView ? "No production lots are available for this period." : "No product sales are available for this period."}/> : isLotView ? rows.map((row) => <tr className={row.status === "loss_maker" ? "is-loss" : ""} key={row.lotId ?? row.lotLabel}><td><code>{row.lotLabel ?? "—"}</code><span>{row.product ?? "—"}</span></td><td>{row.receivedDate ?? "—"}<small>{row.sourceCountry ?? "—"}</small></td><td className="report-number">{NUMBER_FORMATTER.format(row.piecesBought ?? 0)}</td><td className="report-number">{NUMBER_FORMATTER.format(row.piecesSold ?? 0)}</td><td className="report-number">{NUMBER_FORMATTER.format(row.remaining ?? 0)}</td><td className="report-number">{money(row.unitCost)}</td><td className="report-number">{money(row.lotRevenue)}</td><td className="report-number">{money(row.lotProfit)}</td><td className="report-number">{percentage(row.sellThroughPct)}</td><td><span className={`lot-status ${lotStatusClass(row.status)}`}>{String(row.status ?? "active").replaceAll("_", " ")}</span></td></tr>) : rows.map((row) => <tr className={row.flags?.includes("loss") ? "is-loss" : ""} key={`${row.product_id}-${row.variant_id}`}><td><span>{row.product_name}</span><small>{row.sku ?? "—"}</small></td><td>{row.category ?? "—"}</td><td className="report-number">{NUMBER_FORMATTER.format(row.units)}</td><td className="report-number">{money(row.revenue)}</td><td className="report-number">{money(row.cogs)}</td><td className="report-number">{money(row.profit)}</td><td className="report-number">{percentage(row.marginPct)}</td><td>{row.flags?.length ? row.flags.map((flag) => <span className={`lot-status ${flag === "loss" ? "loss" : "low"}`} key={flag}>{flag.replaceAll("_", " ")}</span>) : <span className="lot-status active">On target</span>}</td></tr>)}
      </tbody></table></div>
      {!isLotView && pageLimit > 0 && total > pageLimit && <div className="report-pagination"><span>Showing page {page} of {Math.ceil(total / pageLimit)}</span><div><button type="button" disabled={page <= 1 || loading} onClick={() => onPageChange(page - 1)}>Previous</button><button type="button" disabled={page * pageLimit >= total || loading} onClick={() => onPageChange(page + 1)}>Next</button></div></div>}
    </section>
  </>;
}

function downloadCsv(filename, rows) {
  const csv = rows.map((row) => row.map((value) => `"${String(value ?? "").replaceAll('"', '""')}"`).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState("profit-loss");
  const [period, setPeriod] = useState("Monthly");
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [view, setView] = useState("product");
  const [page, setPage] = useState(1);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");
  const periodParams = useMemo(() => getPeriodParams(period), [period]);
  const periodLabel = useMemo(() => getPeriodLabel(period), [period]);

  useEffect(() => {
    let current = true;
    setLoading(true);
    setError("");
    setReportData(null);
    const timer = setTimeout(() => {
      let request;
      if (activeTab === "profit-loss") request = getProfitLossReport(periodParams);
      else if (activeTab === "sales") request = getSalesReport({ ...periodParams, granularity: period === "Quarterly" ? "month" : "day" });
      else request = getProductProfitabilityReport({ ...periodParams, view, search, page, limit: 20 });
      request.then((response) => { if (current) setReportData(response.data); })
        .catch((requestError) => { if (current) setError(requestError.message || "Could not load finance report data"); })
        .finally(() => { if (current) setLoading(false); });
    }, activeTab === "profitability" && search ? 250 : 0);
    return () => { current = false; clearTimeout(timer); };
  }, [activeTab, period, periodParams, view, search, page]);

  const exportAll = async () => {
    setExporting(true);
    setExportError("");
    try {
      const [pnlResponse, salesResponse, firstProductPage] = await Promise.all([
        getProfitLossReport(periodParams),
        getSalesReport({ ...periodParams, granularity: period === "Quarterly" ? "month" : "day" }),
        getProductProfitabilityReport({ ...periodParams, view: "product", page: 1, limit: 100 }),
      ]);
      const products = [...firstProductPage.data.rows];
      const productPages = Math.ceil(firstProductPage.data.meta.total / firstProductPage.data.meta.limit);
      for (let productPage = 2; productPage <= productPages; productPage += 1) {
        const response = await getProductProfitabilityReport({ ...periodParams, view: "product", page: productPage, limit: 100 });
        products.push(...response.data.rows);
      }
      const rows = [["Report", "Item", "Current", "Previous", "Change", "Details"]];
      for (const line of pnlResponse.data.lines) rows.push(["Profit & Loss", line.label, line.current, line.previous, line.changePct, line.drilldown?.type]);
      for (const sale of salesResponse.data.rows) rows.push(["Sales", sale.date, sale.grossSales, sale.discounts, sale.netRevenue, `${sale.orders} orders; AOV ${sale.aov}`]);
      for (const product of products) rows.push(["Product Profitability", `${product.product_name} (${product.sku ?? "no SKU"})`, product.revenue, product.cogs, product.profit, `${product.units} units; ${product.marginPct}% margin`]);
      downloadCsv("ha-financial-reports.csv", rows);
    } catch (requestError) {
      setExportError(requestError.message || "Could not export finance reports");
    } finally {
      setExporting(false);
    }
  };

  const currentQuarter = Math.floor(new Date().getMonth() / 3) + 1;
  return <main className="pa-content expense-content reference-expense-page reports-page">
    <div className="reference-heading reports-heading"><div className="reference-title-block"><div className="reference-eyebrow"><span>H&amp;A · Finance</span><i/> Reports</div><h1>Financial Reports</h1><p>Review operating results, sales activity, and product profitability from recorded finance data.</p></div>
      <div className="reference-heading-actions"><div className="period-control" aria-label="Report period">{["Weekly", "Monthly", "Quarterly"].map((value) => <button type="button" aria-pressed={period === value} className={period === value ? "is-selected" : ""} onClick={() => { setPeriod(value); setPage(1); }} key={value}>{value === "Quarterly" ? `Q${currentQuarter}` : value}</button>)}</div><button type="button" className="expense-button export-button" onClick={exportAll} disabled={exporting}><Icon name="download" size={14}/> {exporting ? "Exporting…" : "Export All (CSV)"}</button></div>
    </div>
    <ReportTabs active={activeTab} onChange={(tab) => { setActiveTab(tab); setPage(1); }}/>
    {error && <div className="expense-error" role="alert">{error}</div>}
    {exportError && <div className="expense-error" role="alert">Export failed: {exportError}</div>}
    {activeTab === "profit-loss" && <ProfitLossReport data={reportData} loading={loading} error={error} periodLabel={periodLabel}/>}
    {activeTab === "sales" && <SalesReport data={reportData} loading={loading} error={error} periodLabel={periodLabel}/>}
    {activeTab === "profitability" && <ProductProfitabilityReport data={reportData} loading={loading} error={error} periodLabel={periodLabel} view={view} onViewChange={(nextView) => { setView(nextView); setPage(1); }} search={search} onSearchChange={(value) => { setSearch(value); setPage(1); }} page={page} onPageChange={setPage}/>}
    <footer className="expense-footer"><span>H&amp;A Clothing · Finance</span><span>Financial Management</span></footer>
  </main>;
}
