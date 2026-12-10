const WIDTH = 960;
const HEIGHT = 360;
const PADDING = { top: 20, right: 24, bottom: 48, left: 82 };

const SERIES = [
  { key: "netRevenue", label: "Sales", color: "#315f70" },
  { key: "operatingExpenses", label: "Expenses", color: "#b46a4d" },
  { key: "netProfit", label: "Profit", color: "#4b8065" },
];

function formatCurrency(value, currency) {
  if (!currency) {
    return new Intl.NumberFormat("en-LK", { maximumFractionDigits: 0 }).format(value);
  }
  return new Intl.NumberFormat("en-LK", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(value) {
  return new Intl.DateTimeFormat("en-LK", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}

export default function FinancialTrendChart({ rows, currency }) {
  if (!rows.length) {
    return <p className="m8-subtitle">No financial data recorded for this period.</p>;
  }

  const plotWidth = WIDTH - PADDING.left - PADDING.right;
  const plotHeight = HEIGHT - PADDING.top - PADDING.bottom;
  const values = rows.flatMap((row) => SERIES.map(({ key }) => Number(row[key]) || 0));
  const minValue = Math.min(0, ...values);
  const rawMaxValue = Math.max(0, ...values);
  const maxValue = rawMaxValue === minValue ? minValue + 1 : rawMaxValue;
  const valueRange = maxValue - minValue || 1;
  const pointsFor = (key) =>
    rows.map((row, index) => {
      const x = rows.length === 1
        ? PADDING.left + plotWidth / 2
        : PADDING.left + (index / (rows.length - 1)) * plotWidth;
      const value = Number(row[key]) || 0;
      const y = PADDING.top + ((maxValue - value) / valueRange) * plotHeight;
      return { x, y, value, date: row.date };
    });
  const tickCount = 4;

  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "14px", marginBottom: "12px" }}>
        {SERIES.map((series) => (
          <span key={series.key} style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "13px" }}>
            <span aria-hidden="true" style={{ width: "10px", height: "10px", borderRadius: "50%", background: series.color }} />
            {series.label}
          </span>
        ))}
      </div>
      <p className="m8-subtitle" style={{ marginBottom: "10px" }}>
        {currency ? `Amounts in ${currency}` : "Amounts shown as stored; currency is not normalized."}
      </p>
      <div style={{ width: "100%", overflowX: "auto" }}>
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={
            currency
              ? `Daily net sales, product costs, operating expenses, and net profit in ${currency}`
              : "Daily net sales, product costs, operating expenses, and net profit; source currency is not normalized"
          }
          style={{ display: "block", width: "100%", minWidth: "640px", height: "auto" }}
        >
          {Array.from({ length: tickCount + 1 }, (_, index) => {
            const value = minValue + (valueRange * index) / tickCount;
            const y = PADDING.top + plotHeight - (plotHeight * index) / tickCount;
            return (
              <g key={index}>
                <line x1={PADDING.left} x2={WIDTH - PADDING.right} y1={y} y2={y} stroke="#e6e5e1" />
                <text x={PADDING.left - 10} y={y + 4} textAnchor="end" fill="#666" fontSize="11">
                  {new Intl.NumberFormat("en-LK", { notation: "compact", maximumFractionDigits: 1 }).format(value)}
                </text>
              </g>
            );
          })}
          {rows.map((row, index) => {
            const shouldLabel = index === 0 || index === rows.length - 1 || index % Math.ceil(rows.length / 6) === 0;
            if (!shouldLabel) return null;
            const x = rows.length === 1
              ? PADDING.left + plotWidth / 2
              : PADDING.left + (index / (rows.length - 1)) * plotWidth;
            return (
              <text key={row.date} x={x} y={HEIGHT - 14} textAnchor="middle" fill="#666" fontSize="11">
                {formatDate(row.date)}
              </text>
            );
          })}
          {SERIES.map((series) => {
            const points = pointsFor(series.key);
            return (
              <g key={series.key}>
                <polyline
                  fill="none"
                  stroke={series.color}
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  points={points.map(({ x, y }) => `${x},${y}`).join(" ")}
                />
                {points.map((point) => (
                  <circle key={point.date} cx={point.x} cy={point.y} r="3" fill={series.color}>
                    <title>{`${formatDate(point.date)} - ${series.label}: ${formatCurrency(point.value, currency)}`}</title>
                  </circle>
                ))}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
