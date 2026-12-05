import { useMemo, useState } from "react";
import Icon from "../../../components/Icon";

const initialGarments = [
  { sku: "HA-TOP-002-L", name: "Contrast Binding Fitted Top", category: "Tops", color: "Noir / Lilac", retailPrice: 68, unitCost: 21.5, history: [
    { amount: 21.5, date: "Oct 12, 2025", note: "Silk indexation +8% approved for Q3 run by M. Laurent." },
    { amount: 20, date: "Jul 18, 2025", note: "Artisan cut adjustments by Atelier Merchandising." },
    { amount: 18.5, date: "May 04, 2025", note: "Initial pre-production baseline cost." },
  ] },
  { sku: "HA-DRS-004-M", name: "Tiered Silk Chiffon Maxi", category: "Dresses", color: "Lavender Mist", retailPrice: 135, unitCost: 42, history: [
    { amount: 42, date: "Sep 24, 2025", note: "Current atelier production cost." },
    { amount: 39.5, date: "Jun 16, 2025", note: "Silk sourcing adjustment." },
    { amount: 37, date: "Mar 02, 2025", note: "Initial production baseline." },
  ] },
  { sku: "HA-TRS-011-S", name: "Pleated Crepe Cigarette Trouser", category: "Tailoring", color: "Deep Damson", retailPrice: 110, unitCost: 36.8, history: [
    { amount: 36.8, date: "Sep 19, 2025", note: "Current atelier production cost." },
    { amount: 34.2, date: "Jun 05, 2025", note: "Crepe fabric adjustment." },
    { amount: 32, date: "Feb 20, 2025", note: "Initial production baseline." },
  ] },
  { sku: "HA-OUT-009-M", name: "Organza Atelier Trench Coat", category: "Tailoring", color: "Amethyst", retailPrice: 245, unitCost: 82, history: [
    { amount: 82, date: "Sep 12, 2025", note: "Current atelier production cost." },
    { amount: 78, date: "Jun 02, 2025", note: "Lining and trim adjustment." },
    { amount: 74, date: "Jan 28, 2025", note: "Initial production baseline." },
  ] },
  { sku: "HA-TOP-014-XS", name: "Asymmetric Cowl Neck Camisole", category: "Tops", color: "Heather Satin", retailPrice: 54, unitCost: 18.2, history: [
    { amount: 18.2, date: "Aug 28, 2025", note: "Current atelier production cost." },
    { amount: 17.4, date: "May 12, 2025", note: "Satin sourcing adjustment." },
    { amount: 16.8, date: "Feb 10, 2025", note: "Initial production baseline." },
  ] },
];

const currency = (value) => `$${Number(value).toFixed(2)}`;
const margin = (garment) => ((garment.retailPrice - garment.unitCost) / garment.retailPrice) * 100;

function CostTrend({ history }) {
  const points = [...history].reverse();
  const amounts = points.map(({ amount }) => amount);
  const min = Math.min(...amounts);
  const range = Math.max(...amounts) - min || 1;
  const plotted = amounts.map((amount, index) => ({
    x: 18 + (index * 244) / Math.max(amounts.length - 1, 1),
    y: 45 - ((amount - min) / range) * 29,
  }));
  const middle = points[Math.floor(points.length / 2)];
  return <div className="cost-trend-chart">
    <svg viewBox="0 0 280 60" preserveAspectRatio="none" role="img" aria-label="Unit cost progression">
      <polyline points={plotted.map(({ x, y }) => `${x},${y}`).join(" ")} />
      {plotted.map(({ x, y }, index) => <circle key={`${x}-${y}`} cx={x} cy={y} r={index === plotted.length - 1 ? 3.5 : 3} className={index === plotted.length - 1 ? "is-current" : ""} />)}
    </svg>
    <div className="cost-trend-labels"><span>{points[0]?.date.slice(0, 3)} {points[0]?.date.slice(-4)}</span><span>{middle?.date.slice(0, 3)} {middle?.date.slice(-4)}</span><strong>Current ({currency(history[0]?.amount)})</strong></div>
  </div>;
}

export default function ProductCostsPage() {
  const [garments, setGarments] = useState(initialGarments);
  const [selectedSku, setSelectedSku] = useState(initialGarments[0].sku);
  const [category, setCategory] = useState("All Garments");
  const [search, setSearch] = useState("");
  const [period, setPeriod] = useState("Monthly Q2");
  const [newCost, setNewCost] = useState("");

  const filteredGarments = useMemo(() => garments.filter((garment) => {
    const categoryMatches = category === "All Garments" || garment.category === category;
    const term = search.trim().toLowerCase();
    const searchMatches = !term || `${garment.name} ${garment.sku} ${garment.category} ${garment.color}`.toLowerCase().includes(term);
    return categoryMatches && searchMatches;
  }), [garments, category, search]);
  const selectedGarment = garments.find((garment) => garment.sku === selectedSku) ?? garments[0];

  const exportCsv = () => {
    const rows = [["Garment", "SKU", "Category", "Retail Price (USD)", "Unit COGS (USD)", "Gross Margin"], ...filteredGarments.map((garment) => [garment.name, garment.sku, garment.category, garment.retailPrice.toFixed(2), garment.unitCost.toFixed(2), `${margin(garment).toFixed(1)}%`])];
    const csv = rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "ha-product-costs.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const recordRevision = (event) => {
    event.preventDefault();
    const amount = Number(newCost);
    if (!Number.isFinite(amount) || amount <= 0 || !selectedGarment) return;
    const date = new Intl.DateTimeFormat("en-US", { month: "short", day: "2-digit", year: "numeric" }).format(new Date());
    setGarments((current) => current.map((garment) => garment.sku === selectedSku
      ? { ...garment, unitCost: amount, history: [{ amount, date, note: "Cost revision recorded by Finance Admin." }, ...garment.history] }
      : garment));
    setNewCost("");
  };

  if (!selectedGarment) return null;

  return <main className="expense-content reference-expense-page product-costs-page">
    <div className="reference-heading product-costs-heading">
      <div className="reference-title-block">
        <div className="reference-eyebrow"><span>Atelier back-office</span><i/> Ledger</div>
        <h1>Product Cost Management</h1>
        <p>Unit manufacturing economics, procurement costs, and gross margin integrity across the atelier collection.</p>
      </div>
      <div className="product-cost-actions">
        <div className="period-control" aria-label="Product cost period">{["Weekly", "Monthly Q2", "Drops"].map((value) => <button type="button" aria-pressed={period === value} className={period === value ? "is-selected" : ""} onClick={() => setPeriod(value)} key={value}>{value}</button>)}</div>
        <button type="button" className="product-cost-export" onClick={exportCsv}><Icon name="download" size={16}/> Export / Update</button>
      </div>
    </div>

    <section className="expense-kpis product-cost-kpis" aria-label="Product cost summary">
      <article className="expense-kpi"><span className="kpi-label">Gross Margin</span><strong>64.8%</strong><small className="cost-positive">Target 65% · On Track</small></article>
      <article className="expense-kpi"><span className="kpi-label">Total COGS Value</span><strong>$412,850</strong><small>Across 52 active SKUs</small></article>
      <article className="expense-kpi"><span className="kpi-label">Direct Craft Ratio</span><strong>58.2%</strong><small>Atelier tailoring &amp; silks</small></article>
      <article className="expense-kpi"><span className="kpi-label">Inventory Audit Rate</span><strong>99.6%</strong><small>Reconciled for Q2</small></article>
    </section>

    <div className="product-cost-workspace">
      <section className="product-cost-table-card" aria-label="Garment costs">
        <div className="product-cost-table-controls">
          <div className="cost-category-tabs" aria-label="Filter garments by category">{["All Garments", "Tops", "Dresses", "Tailoring"].map((value) => <button type="button" className={category === value ? "is-selected" : ""} aria-pressed={category === value} onClick={() => setCategory(value)} key={value}>{value}{value === "All Garments" ? ` (${garments.length})` : ""}</button>)}</div>
          <label className="ledger-search product-cost-search"><Icon name="search" size={16}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search garment or SKU…" aria-label="Search garment or SKU"/></label>
        </div>
        <div className="product-cost-table-wrap"><table className="product-cost-table"><thead><tr><th>Garment / SKU</th><th>Category</th><th>Retail Price</th><th>Unit COGS</th><th>Gross Margin</th><th>Status</th></tr></thead><tbody>
          {filteredGarments.map((garment) => <tr key={garment.sku} className={selectedSku === garment.sku ? "is-selected" : ""} onClick={() => setSelectedSku(garment.sku)}>
            <td><strong>{garment.name}</strong><small><code>{garment.sku}</code><i>·</i>{garment.color}</small></td><td>{garment.category}</td><td className="cost-number">{currency(garment.retailPrice)}</td><td className="cost-number">{currency(garment.unitCost)}</td><td className="cost-margin">{margin(garment).toFixed(1)}%</td><td><span className="cost-status"><i/>{margin(garment) >= 65 ? "On Target" : "Review"}</span></td>
          </tr>)}
          {!filteredGarments.length && <tr><td colSpan="6" className="product-cost-empty">No garments match this filter.</td></tr>}
        </tbody></table></div>
        <footer className="product-cost-pagination"><span>Showing {filteredGarments.length} of {garments.length} garments</span><div><button type="button" disabled>Previous</button><button type="button" className="is-current">1</button><button type="button" disabled>Next</button></div></footer>
      </section>

      <aside className="product-cost-audit-card" aria-label="Selected garment cost details">
        <section className="cost-target-section">
          <div className="cost-target-heading"><div><span className="cost-section-label">Target Garment</span><h2>{selectedGarment.name}</h2><code>{selectedGarment.sku}</code></div><i className="cost-target-dot"/></div>
          <div className="cost-target-metrics"><div><span>Retail Benchmark</span><strong>{currency(selectedGarment.retailPrice)}</strong></div><div><span>Gross Margin</span><strong className="cost-margin">{margin(selectedGarment).toFixed(1)}%</strong></div></div>
        </section>
        <div className="cost-audit-content">
          <section className="cost-progression"><div className="cost-section-heading"><span className="cost-section-label">Cost Progression</span><strong>{currency(selectedGarment.history.at(-1)?.amount)} → {currency(selectedGarment.unitCost)}</strong></div><CostTrend history={selectedGarment.history}/></section>
          <section className="cost-revision-log"><span className="cost-section-label">Revision Log</span>{selectedGarment.history.slice(0, 3).map((revision, index) => <article className={`cost-revision-entry${index === 0 ? " is-current" : ""}`} key={`${revision.date}-${revision.amount}`}><div><strong>{currency(revision.amount)} USD</strong><time>{revision.date}</time></div><p>{revision.note}</p></article>)}</section>
          <form className="cost-revision-form" onSubmit={recordRevision}><label className="cost-section-label" htmlFor="new-unit-cost">Record Revision</label><div><input id="new-unit-cost" type="number" min="0.01" step="0.01" value={newCost} onChange={(event) => setNewCost(event.target.value)} placeholder="New cost ($ USD)" required/><button type="submit" disabled={!newCost}>Update Cost</button></div></form>
        </div>
      </aside>
    </div>
  </main>;
}
