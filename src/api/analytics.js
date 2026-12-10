// Analytics API client with CSV & genuine PDF report generation.
import { apiClient, mockResponse } from "./client";
import { API_BASE_URL } from "../utils/constants";
import { buildMockAnalyticsSummary } from "./mocks/analytics.mock";

const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === "true";

export async function fetchAnalyticsDashboard({ from, to } = {}) {
  if (USE_MOCKS) {
    return mockResponse(buildMockAnalyticsSummary({ from, to }));
  }
  const res = await apiClient.get("/admin/analytics/dashboard", { from, to });
  return res?.data ?? res;
}

export async function downloadSalesReportCsv({ from, to } = {}) {
  if (USE_MOCKS) {
    const summary = buildMockAnalyticsSummary({ from, to });
    const header = "Date,Completed Orders,Revenue (LKR)";
    const lines = summary.salesTrend.map(
      (r) => `${r.date},${r.orders},${r.revenue}`,
    );
    const csvContent = "\uFEFF" + [header, ...lines].join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8" });
    triggerBrowserDownload(
      blob,
      `ha-clothing-sales-${summary.range.from}-to-${summary.range.to}.csv`,
    );
    return;
  }

  const url = new URL(`${API_BASE_URL}/admin/analytics/export.csv`);
  if (from) url.searchParams.set("from", from);
  if (to) url.searchParams.set("to", to);

  const token = localStorage.getItem("token");
  const response = await fetch(url, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  if (!response.ok) {
    throw new Error("Failed to export sales report CSV");
  }

  const blob = await response.blob();
  triggerBrowserDownload(blob, `ha-clothing-sales-${from || "report"}.csv`);
}

// Generates a genuine multi-page PDF 1.4 document with zero external dependencies.
export function downloadAnalyticsPdfReport(summary) {
  if (!summary) return;
  const { range, overview, salesTrend = [], topProducts = [] } = summary;

  const lines = [
    { text: "H&A CLOTHING - STORE ANALYTICS REPORT", bold: true, size: 16 },
    {
      text: `Reporting Period: ${range.from} to ${range.to}`,
      bold: false,
      size: 11,
    },
    {
      text: "-----------------------------------------------------------------------",
      size: 10,
    },
    { text: "EXECUTIVE SUMMARY", bold: true, size: 12 },
    {
      text: `Total Revenue: LKR ${Number(
        overview.total_revenue || 0,
      ).toLocaleString("en-LK", {
        minimumFractionDigits: 2,
      })}`,
      size: 10,
    },
    {
      text: `Total Orders: ${overview.total_orders ?? 0} (Completed: ${
        overview.completed_orders ?? 0
      }, Cancelled: ${overview.cancelled_orders ?? 0})`,
      size: 10,
    },
    {
      text: `Average Order Value: LKR ${Number(
        overview.average_order_value || 0,
      ).toLocaleString("en-LK", { minimumFractionDigits: 2 })}`,
      size: 10,
    },
    {
      text: `Customers: ${overview.total_customers ?? 0} (+${
        overview.new_customers ?? 0
      } new in range)`,
      size: 10,
    },
    { text: " ", size: 10 },
    { text: "TOP-SELLING PRODUCTS", bold: true, size: 12 },
    ...(topProducts.length === 0
      ? [{ text: "No product sales recorded in this date range.", size: 10 }]
      : topProducts
          .map(
            (p, i) =>
              `${i + 1}. ${p.product_name} (${p.category_name}) - ${p.units_sold} units | LKR ${Number(
                p.revenue,
              ).toLocaleString("en-LK", { minimumFractionDigits: 2 })}`,
          )
          .map((text) => ({ text, size: 10 }))),
    { text: " ", size: 10 },
    { text: "DAILY SALES BREAKDOWN", bold: true, size: 12 },
    { text: "Date            | Orders | Revenue (LKR)", bold: true, size: 10 },
    ...(salesTrend.length === 0
      ? [{ text: "No completed orders in this date range.", size: 10 }]
      : salesTrend.map((d) => ({
          text: `${d.date}      | ${String(d.orders).padEnd(6, " ")} | ${Number(
            d.revenue,
          ).toLocaleString("en-LK", { minimumFractionDigits: 2 })}`,
          size: 10,
        }))),
  ];

  const pdfBytes = buildPdfBytes(lines);
  const blob = new Blob([pdfBytes], { type: "application/pdf" });
  triggerBrowserDownload(
    blob,
    `ha-clothing-analytics-${range.from}-to-${range.to}.pdf`,
  );
}

function sanitizePdfText(text) {
  return String(text)
    .replace(/[^\x20-\x7E]/g, "-")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function buildPdfBytes(lines) {
  const pages = [[]];
  let y = 740;

  for (const line of lines) {
    if (y < 60) {
      pages.push([]);
      y = 740;
    }
    const fontKey = line.bold ? "/F2" : "/F1";
    const size = line.size || 10;
    const safe = sanitizePdfText(line.text);
    pages[pages.length - 1].push(
      `BT ${fontKey} ${size} Tf 50 ${y} Td (${safe}) Tj ET`,
    );
    y -= size + 6;
  }

  const objects = [];
  const pageObjIds = pages.map((_, idx) => 5 + idx * 2);

  objects[1] = "<< /Type /Catalog /Pages 2 0 R >>";
  objects[2] = `<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${
    pages.length
  } >>`;
  objects[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>";
  objects[4] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>";

  pages.forEach((commands, idx) => {
    const pageId = 5 + idx * 2;
    const streamId = 6 + idx * 2;
    const streamBody = commands.join("\n");
    objects[pageId] =
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] ` +
      `/Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${streamId} 0 R >>`;
    objects[streamId] =
      `<< /Length ${streamBody.length} >>\nstream\n${streamBody}\nendstream`;
  });

  const encoder = new TextEncoder();
  let pdf = "%PDF-1.4\n";
  const offsets = [0];

  for (let i = 1; i < objects.length; i++) {
    offsets[i] = encoder.encode(pdf).length;
    pdf += `${i} 0 obj\n${objects[i]}\nendobj\n`;
  }

  const xrefOffset = encoder.encode(pdf).length;
  pdf += `xref\n0 ${objects.length}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i < objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }

  pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return encoder.encode(pdf);
}

function triggerBrowserDownload(blob, filename) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(link.href);
}
