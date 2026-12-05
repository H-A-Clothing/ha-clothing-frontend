import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../../../components/Icon";

const REPORT_TABS = [
  { id: "profit-loss", label: "Monthly Profit & Loss" },
  { id: "sales", label: "Sales Report" },
  { id: "profitability", label: "Product Profitability" },
];

const pnlRows = [
  { label: "Sales (Gross)", current: 196450, previous: 174900, change: "+12.3%", link: "View Orders", kind: "normal" },
  { label: "Discounts & Allowances", current: -12250, previous: -11020, change: "+11.2%", link: "View Orders", kind: "child" },
  { label: "Net Revenue", current: 184200, previous: 163880, change: "+12.4%", link: "View Orders", kind: "total" },
  { label: "Cost of Products (COGS)", current: -64840, previous: -59270, change: "+9.4%", link: "View Costs", kind: "child" },
  { label: "Gross Profit", current: 119360, previous: 104610, change: "+14.1%", link: "View Profitability", kind: "total" },
  { label: "Operating Expenses", current: null, previous: null, change: "", link: "", kind: "group" },
  { label: "Marketing & Boosts", current: -16400, previous: -15200, change: "+7.9%", link: "View Expenses", kind: "child" },
  { label: "Delivery & Courier", current: -7850, previous: -7310, change: "+7.4%", link: "View Expenses", kind: "child" },
  { label: "Packaging & Ribbons", current: -4120, previous: -3980, change: "+3.5%", link: "View Expenses", kind: "child" },
  { label: "Fuel & Fleet", current: -1950, previous: -2140, change: "-8.9%", link: "View Expenses", kind: "child" },
  { label: "Store Costs (Paris Flagship)", current: -12800, previous: -12800, change: "0.0%", link: "View Expenses", kind: "child" },
  { label: "Other Operating", current: -3700, previous: -3500, change: "+5.7%", link: "View Expenses", kind: "child" },
  { label: "Payment Processing Fees", current: -5525, previous: -5110, change: "+8.1%", link: "View Orders", kind: "child" },
  { label: "Net Profit (What's Left)", current: 67015, previous: 54570, change: "+22.8%", link: "Export Statement", kind: "final" },
];

const salesRows = [
  { date: "May 31, 2025", orders: 54, gross: 7840, discounts: -420, revenue: 7420, aov: 145.19 },
  { date: "May 30, 2025", orders: 49, gross: 6910, discounts: -380, revenue: 6530, aov: 141.02 },
  { date: "May 29, 2025", orders: 61, gross: 8620, discounts: -510, revenue: 8110, aov: 141.31 },
  { date: "May 28, 2025", orders: 43, gross: 5890, discounts: -295, revenue: 5595, aov: 136.98 },
  { date: "May 27, 2025", orders: 47, gross: 6450, discounts: -340, revenue: 6110, aov: 137.23 },
];

const categoryMix = [
  { label: "Dresses & Gowns", value: 82509, share: 42 },
  { label: "Tops & Blouses", value: 41254, share: 21 },
  { label: "Tailoring & Trousers", value: 35361, share: 18 },
  { label: "Knitwear", value: 21610, share: 11 },
  { label: "Accessories", value: 15716, share: 8 },
];

const tenderMix = [
  { label: "Credit Card", value: 113941, share: 58 },
  { label: "Apple Pay / Express", value: 43219, share: 22 },
  { label: "Bank Transfer", value: 25538, share: 13 },
  { label: "Installments", value: 13752, share: 7 },
];

const lots = [
  { id: "LOT-2025-04", name: "Contrast Binding Fitted Top", category: "Tops", date: "Apr 12, 2025", supplier: "Atelier Lyon", bought: 500, sold: 412, unitCost: 21.5, revenue: 28016, profit: 19158, status: "Active" },
  { id: "LOT-2025-05", name: "Tiered Silk Chiffon Maxi", category: "Dresses", date: "Apr 18, 2025", supplier: "Maison Soie Paris", bought: 220, sold: 198, unitCost: 42, revenue: 26730, profit: 18414, status: "Low Stock" },
  { id: "LOT-2025-03", name: "Pleated Crepe Cigarette Trouser", category: "Tailoring", date: "Mar 28, 2025", supplier: "Tailleur Milan", bought: 245, sold: 245, unitCost: 36.8, revenue: 26950, profit: 17934, status: "Sold Out" },
  { id: "LOT-2025-07", name: "Organza Atelier Trench Coat", category: "Tailoring", date: "May 02, 2025", supplier: "Atelier Lyon", bought: 120, sold: 84, unitCost: 82, revenue: 20580, profit: 13692, status: "Active" },
  { id: "LOT-2025-06", name: "Silk Ribbon Scrunchie Set", category: "Accessories", date: "Apr 25, 2025", supplier: "Maison Soie Paris", bought: 200, sold: 160, unitCost: 30, revenue: 4480, profit: -320, status: "Loss-Maker" },
  { id: "LOT-2025-08", name: "Bespoke Monogrammed Garment Bag", category: "Accessories", date: "May 06, 2025", supplier: "Broderie Paris", bought: 60, sold: 42, unitCost: 40, revenue: 1260, profit: -420, status: "Loss-Maker" },
];

const money = (value, { parentheses = false } = {}) => {
  const formatted = `$${Math.abs(value).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  return value < 0 ? (parentheses ? `(${formatted})` : `-${formatted}`) : formatted;
};

function downloadCsv(filename, rows) {
  const csv = rows.map((row) => row.map((value) => `"${String(value ?? "").replaceAll('"', '""')}"`).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function MetricCard({ label, value, badge, detail, badgeTone = "positive", valueClass = "" }) {
  return <article className="expense-kpi report-metric-card"><div className="report-metric-heading"><span className="kpi-label">{label}</span>{badge && <span className={`report-metric-badge ${badgeTone}`}>{badge}</span>}</div><strong className={valueClass}>{value}</strong><small>{detail}</small></article>;
}

function ReportTabs({ active, onChange }) {
  return <nav className="report-tabs" aria-label="Financial reports">{REPORT_TABS.map((tab) => <button type="button" key={tab.id} className={active === tab.id ? "is-active" : ""} aria-current={active === tab.id ? "page" : undefined} onClick={() => onChange(tab.id)}>{tab.label}</button>)}</nav>;
}

function ProfitLossReport() {
  return <>
    <section className="expense-kpis report-kpis" aria-label="Profit and loss summary">
      <MetricCard label="Net Revenue" value="$184,200" badge="+12.4%" detail="vs $163,880 prev. month" />
      <MetricCard label="Gross Profit" value="$119,360" badge="+14.1%" detail="64.8% margin · vs $104,610" />
      <MetricCard label="Operating Expenses" value="$46,820" badge="+4.2%" badgeTone="warning" detail="vs $44,930 prev. month" />
      <MetricCard label={'Net Profit ("What\'s left")'} value="$67,015" badge="+22.8%" detail="36.4% net · vs $54,570" />
    </section>
    <section className="report-card report-statement-card">
      <header className="report-card-heading"><div><span className="report-eyebrow">Statement of Operations</span><h2>Monthly Profit &amp; Loss Waterfall</h2></div><div className="report-period-meta"><span>May 2025 (Q2)</span><small>Currency: USD</small></div></header>
      <div className="report-table-scroll"><table className="report-table pnl-table"><thead><tr><th>Line Item</th><th>Current Month</th><th>Previous Month</th><th>% Change</th><th>Drill-down</th></tr></thead><tbody>{pnlRows.map((row) => <tr className={`pnl-${row.kind}`} key={row.label}>
        <td>{row.kind === "child" ? <span className="pnl-indent">– </span> : row.kind === "total" || row.kind === "final" ? <span className="pnl-indent">= </span> : null}{row.label}</td>
        <td className="report-number">{row.current === null ? "" : money(row.current, { parentheses: true })}</td>
        <td className="report-number">{row.previous === null ? "" : money(row.previous, { parentheses: true })}</td>
        <td className={`report-change${row.change.startsWith("-") ? " is-good" : row.change.startsWith("+") && row.kind === "child" ? " is-cost" : " is-good"}`}>{row.change}</td>
        <td>{row.link && (row.link.includes("Expenses") ? <Link to="/admin/finance/expenses">{row.link} →</Link> : row.link.includes("Costs") ? <Link to="/admin/finance/product-costs">{row.link} →</Link> : row.link.includes("Profitability") ? <span>{row.link} →</span> : <span>{row.link} →</span>)}</td>
      </tr>)}</tbody></table></div>
    </section>
  </>;
}

function MixCard({ eyebrow, title, items }) {
  return <section className="report-card report-mix-card"><span className="report-eyebrow">{eyebrow}</span><h2>{title}</h2><div className="report-mix-list">{items.map((item, index) => <div className="report-mix-item" key={item.label}><div><span>{item.label}</span><strong>{money(item.value, { parentheses: false })}<small> ({item.share}%)</small></strong></div><div className="report-mix-track"><i style={{ width: `${item.share}%`, opacity: 1 - index * .1 }}/></div></div>)}</div></section>;
}

function SalesReport() {
  return <>
    <section className="expense-kpis report-kpis" aria-label="Sales summary">
      <MetricCard label="Gross Revenue" value="$196,450" badge="+12.3%" detail="vs $174,900 prev. month" />
      <MetricCard label="Order Count" value="1,428" badge="+8.4%" detail="vs 1,317 prev. month" />
      <MetricCard label="Average Order Value" value="$137.57" badge="+3.6%" detail="vs $132.80 prev. month" />
      <MetricCard label="Top Channel" value="Paris Flagship" badge="54% Share" badgeTone="subtle" valueClass="report-channel-value" detail="54% · $106,083" />
    </section>
    <section className="report-card report-sales-card">
      <header className="report-card-heading"><div><span className="report-eyebrow">Sales Ledger</span><h2>Daily Sales Summary</h2></div><span className="report-link-label">View Orders →</span></header>
      <div className="report-table-scroll"><table className="report-table sales-table"><thead><tr><th>Date</th><th>Orders</th><th>Gross Sales</th><th>Discounts</th><th>Net Revenue</th><th>AOV</th></tr></thead><tbody>{salesRows.map((row) => <tr key={row.date}><td>{row.date}</td><td className="report-number">{row.orders}</td><td className="report-number">{money(row.gross)}</td><td className="report-number report-muted-number">{money(row.discounts, { parentheses: true })}</td><td className="report-number report-strong-number">{money(row.revenue)}</td><td className="report-number report-muted-number">{money(row.aov)}</td></tr>)}</tbody></table></div>
    </section>
    <div className="report-mix-grid"><MixCard eyebrow="Merchandising" title="Breakdown by Category" items={categoryMix}/><MixCard eyebrow="Tender Mix" title="Breakdown by Payment Method" items={tenderMix}/></div>
  </>;
}

function lotStatusClass(status) {
  if (status === "Loss-Maker") return "loss";
  if (status === "Low Stock") return "low";
  if (status === "Sold Out") return "sold";
  return "active";
}

function ProductProfitabilityReport() {
  const [lotCategory, setLotCategory] = useState("All Categories");
  const [search, setSearch] = useState("");
  const visibleLots = useMemo(() => lots.filter((lot) => {
    const term = search.trim().toLowerCase();
    const matches = !term || `${lot.id} ${lot.name} ${lot.supplier}`.toLowerCase().includes(term);
    return matches && (lotCategory === "All Categories" || lot.category === lotCategory);
  }), [lotCategory, search]);

  return <>
    <section className="expense-kpis report-kpis" aria-label="Product profitability summary">
      <MetricCard label="Total Product Revenue" value="$196,450" badge="+12.3%" detail="vs prev. month" />
      <MetricCard label="Total COGS" value="$64,840" badge="33.0%" badgeTone="subtle" detail="33.0% of revenue" />
      <MetricCard label="Gross Product Profit" value="$131,610" badge="67.0%" detail="67.0% avg margin" />
      <MetricCard label="Loss-Makers Flagged" value="2 SKUs" badge="Needs Review" badgeTone="negative" detail="Negative margin detected" />
    </section>
    <div className="report-lot-controls"><div><select aria-label="Filter lots by category" value={lotCategory} onChange={(event) => setLotCategory(event.target.value)}><option>All Categories</option><option>Tops</option><option>Dresses</option><option>Tailoring</option><option>Accessories</option></select><label className="ledger-search"><Icon name="search" size={16}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search product, SKU, or lot…" aria-label="Search product, SKU, or lot"/></label></div></div>
    <section className="report-card report-lot-card"><header className="report-card-heading"><div><span className="report-eyebrow">Lot Tracking</span><h2>Production Lot Inventory &amp; Sell-Through</h2></div><small>6 production lots · Q2 Atelier Runs</small></header>
      <div className="report-table-scroll"><table className="report-table lot-table"><thead><tr><th>Lot ID &amp; Garment</th><th>Production Date / Supplier</th><th>Pieces Bought</th><th>Pieces Sold</th><th>Remaining</th><th>Unit Cost</th><th>Lot Revenue</th><th>Lot Profit</th><th>Sell-Through %</th><th>Lot Status</th></tr></thead><tbody>{visibleLots.map((lot) => {
        const remaining = lot.bought - lot.sold;
        const sellThrough = (lot.sold / lot.bought) * 100;
        return <tr className={lot.profit < 0 ? "is-loss" : ""} key={lot.id}><td><code>{lot.id}</code><span>{lot.name}</span></td><td>{lot.date}<small>{lot.supplier}</small></td><td className="report-number">{lot.bought}</td><td className="report-number">{lot.sold}</td><td className="report-number">{remaining}</td><td className="report-number">{money(lot.unitCost)}</td><td className="report-number">{money(lot.revenue)}</td><td className={`report-number ${lot.profit < 0 ? "lot-loss-value" : "report-strong-number"}`}>{money(lot.profit)}</td><td className="report-number lot-sellthrough">{sellThrough.toFixed(1)}%</td><td><span className={`lot-status ${lotStatusClass(lot.status)}`}>{lot.status}</span></td></tr>;
      })}{!visibleLots.length && <tr><td colSpan="10" className="report-empty">No production lots match this search.</td></tr>}</tbody></table></div>
    </section>
  </>;
}

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState("profit-loss");
  const [period, setPeriod] = useState("Monthly");
  const currentQuarter = Math.floor(new Date().getMonth() / 3) + 1;

  const exportAll = () => {
    const rows = [["Report", "Line Item", "Current Value", "Previous Value", "Change"]];
    for (const row of pnlRows) rows.push(["Monthly Profit & Loss", row.label, row.current === null ? "" : row.current, row.previous === null ? "" : row.previous, row.change]);
    for (const row of salesRows) rows.push(["Sales Report", row.date, row.gross, row.discounts, row.revenue]);
    for (const lot of lots) rows.push(["Product Profitability", `${lot.id} · ${lot.name}`, lot.revenue, lot.unitCost, lot.profit]);
    downloadCsv("ha-financial-reports.csv", rows);
  };

  return <main className="expense-content reference-expense-page reports-page">
    <div className="reference-heading reports-heading"><div className="reference-title-block"><div className="reference-eyebrow"><span>H&amp;A · Finance</span><i/> Reports</div><h1>Financial Reports</h1><p>Core accounting statements, sales performance, product profitability, and campaign ROI.</p></div>
      <div className="reports-heading-actions"><div className="period-control" aria-label="Report period">{["Weekly", "Monthly", "Drops"].map((value) => <button type="button" aria-pressed={period === value} className={period === value ? "is-selected" : ""} onClick={() => setPeriod(value)} key={value}>{value === "Monthly" ? `Monthly Q${currentQuarter}` : value}</button>)}</div><button type="button" className="report-export-button" onClick={exportAll}><Icon name="download" size={16}/> Export All (CSV)</button></div>
    </div>
    <ReportTabs active={activeTab} onChange={setActiveTab}/>
    <div className="report-data-note"><Icon name="info" size={14}/> Reference figures shown from the supplied report designs. Live financial report data is not connected yet.</div>
    {activeTab === "profit-loss" && <ProfitLossReport/>}
    {activeTab === "sales" && <SalesReport/>}
    {activeTab === "profitability" && <ProductProfitabilityReport/>}
    <footer className="expense-footer"><span>H&amp;A Clothing · Finance</span><span>Financial Management · Member 7</span></footer>
  </main>;
}
