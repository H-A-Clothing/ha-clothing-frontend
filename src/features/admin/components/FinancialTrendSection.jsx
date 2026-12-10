import { useState } from "react";
import FinancialTrendChart from "./FinancialTrendChart";
import "../admin.css";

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

function getLast30Days() {
  const to = getColomboDate();
  const from = new Date(`${to}T00:00:00.000Z`);
  from.setUTCDate(from.getUTCDate() - 29);
  return { from: from.toISOString().slice(0, 10), to };
}

function getSampleRows(from) {
  const firstDay = new Date(`${from}T00:00:00.000Z`);
  return Array.from({ length: 30 }, (_, index) => {
    const date = new Date(firstDay);
    date.setUTCDate(date.getUTCDate() + index);
    const sales = Math.round(
      40000 + 8500 * Math.sin(index * 0.52) + 2500 * Math.cos(index * 0.21),
    );
    const expenses = Math.round(
      12000 + 2500 * Math.sin(index * 0.44) + 1000 * Math.cos(index * 0.18),
    );
    return {
      date: date.toISOString().slice(0, 10),
      netRevenue: sales,
      operatingExpenses: expenses,
      netProfit: sales - expenses,
    };
  });
}

function formatDate(value) {
  return new Intl.DateTimeFormat("en-LK", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}

export default function FinancialTrendSection() {
  const [range] = useState(getLast30Days);
  const rows = getSampleRows(range.from);

  return (
    <section className="m8-card" aria-labelledby="financial-trend-title">
      <h2 className="m8-card-title" id="financial-trend-title">
        Daily Financial Trend
      </h2>
      <p className="m8-subtitle" style={{ marginBottom: "18px" }}>
        Sample data only: illustrative LKR values, not actual store figures.
        Hover over a point for its daily total.
      </p>
      <p className="m8-subtitle" style={{ marginBottom: "18px" }}>
        Last 30 days ({formatDate(range.from)} to {formatDate(range.to)}).
      </p>
      <FinancialTrendChart rows={rows} currency="LKR" />
    </section>
  );
}
