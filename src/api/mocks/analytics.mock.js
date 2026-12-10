// Dynamic 30-day mock dataset for H&A Clothing Analytics (VITE_USE_MOCKS=true).
const DAILY_RECORDS = [
  { date: "2026-11-01", orders: 9, revenue: 34200 },
  { date: "2026-11-02", orders: 11, revenue: 41800 },
  { date: "2026-11-03", orders: 8, revenue: 29600 },
  { date: "2026-11-04", orders: 13, revenue: 49400 },
  { date: "2026-11-05", orders: 15, revenue: 58500 },
  { date: "2026-11-06", orders: 12, revenue: 45600 },
  { date: "2026-11-07", orders: 17, revenue: 66300 },
  { date: "2026-11-08", orders: 19, revenue: 74100 },
  { date: "2026-11-09", orders: 14, revenue: 51800 },
  { date: "2026-11-10", orders: 10, revenue: 37500 },
  { date: "2026-11-11", orders: 16, revenue: 62400 },
  { date: "2026-11-12", orders: 13, revenue: 48100 },
  { date: "2026-11-13", orders: 15, revenue: 57000 },
  { date: "2026-11-14", orders: 20, revenue: 78000 },
  { date: "2026-11-15", orders: 22, revenue: 85800 },
  { date: "2026-11-16", orders: 14, revenue: 53200 },
  { date: "2026-11-17", orders: 11, revenue: 40700 },
  { date: "2026-11-18", orders: 15, revenue: 56250 },
  { date: "2026-11-19", orders: 17, revenue: 64600 },
  { date: "2026-11-20", orders: 16, revenue: 60800 },
  { date: "2026-11-21", orders: 18, revenue: 69300 },
  { date: "2026-11-22", orders: 14, revenue: 52400 },
  { date: "2026-11-23", orders: 18, revenue: 68900 },
  { date: "2026-11-24", orders: 12, revenue: 44200 },
  { date: "2026-11-25", orders: 21, revenue: 81500 },
  { date: "2026-11-26", orders: 19, revenue: 72300 },
  { date: "2026-11-27", orders: 20, revenue: 76800 },
  { date: "2026-11-28", orders: 24, revenue: 90400 },
  { date: "2026-11-29", orders: 21, revenue: 79800 },
  { date: "2026-11-30", orders: 23, revenue: 87400 },
];

const PRODUCT_SHARES = [
  {
    product_id: 1,
    product_name: "Lilac Mist Silk Wrap Dress",
    category_name: "Dresses",
    unit_price: 4500,
    share: 0.34,
  },
  {
    product_id: 2,
    product_name: "Kurunegala Handloom Linen Top",
    category_name: "Tops",
    unit_price: 3200,
    share: 0.27,
  },
  {
    product_id: 3,
    product_name: "Atelier Pleated Midi Skirt",
    category_name: "Skirts & Trousers",
    unit_price: 3900,
    share: 0.22,
  },
  {
    product_id: 4,
    product_name: "Evening Satin Camisole",
    category_name: "Tops",
    unit_price: 2800,
    share: 0.17,
  },
];

export function buildMockAnalyticsSummary({ from, to } = {}) {
  const activeFrom = from || "2026-11-01";
  const activeTo = to || "2026-11-28";

  if (activeFrom > activeTo) {
    throw new Error(`Invalid range: From Date (${activeFrom}) cannot be later than To Date (${activeTo}).`);
  }

  const filteredDays = DAILY_RECORDS.filter(
    (row) => row.date >= activeFrom && row.date <= activeTo
  );

  const completedOrders = filteredDays.reduce((sum, d) => sum + d.orders, 0);
  const totalRevenue = filteredDays.reduce((sum, d) => sum + d.revenue, 0);
  const pendingOrders = Math.round(completedOrders * 0.06);
  const cancelledOrders = Math.round(completedOrders * 0.04);
  const totalOrders = completedOrders + pendingOrders + cancelledOrders;
  const avgOrderValue = completedOrders > 0 ? totalRevenue / completedOrders : 0;

  const deliveredCount = Math.round(completedOrders * 0.72);
  const dispatchedCount = Math.round(completedOrders * 0.18);
  const processingCount = Math.max(0, completedOrders - deliveredCount - dispatchedCount);

  const statusBreakdown =
    totalOrders === 0
      ? []
      : [
          {
            status: "delivered",
            count: deliveredCount,
            total_amount: (totalRevenue * 0.72).toFixed(2),
          },
          {
            status: "dispatched",
            count: dispatchedCount,
            total_amount: (totalRevenue * 0.18).toFixed(2),
          },
          {
            status: "processing",
            count: processingCount,
            total_amount: (totalRevenue * 0.1).toFixed(2),
          },
          {
            status: "pending_payment",
            count: pendingOrders,
            total_amount: (pendingOrders * avgOrderValue).toFixed(2),
          },
          {
            status: "cancelled",
            count: cancelledOrders,
            total_amount: (cancelledOrders * avgOrderValue).toFixed(2),
          },
        ];

  const topProducts =
    completedOrders === 0
      ? []
      : PRODUCT_SHARES.map((p) => {
          const rev = totalRevenue * p.share;
          const units = Math.max(1, Math.round(rev / p.unit_price));
          return {
            product_id: p.product_id,
            product_name: p.product_name,
            category_name: p.category_name,
            units_sold: units,
            revenue: rev.toFixed(2),
          };
        });

  const categoryMap = new Map();
  for (const item of topProducts) {
    const prev = categoryMap.get(item.category_name) || {
      category_name: item.category_name,
      units_sold: 0,
      revenue: 0,
    };
    prev.units_sold += item.units_sold;
    prev.revenue += Number(item.revenue);
    categoryMap.set(item.category_name, prev);
  }

  const categorySales = Array.from(categoryMap.values()).map((c) => ({
    ...c,
    revenue: c.revenue.toFixed(2),
  }));

  return {
    range: { from: activeFrom, to: activeTo },
    overview: {
      total_orders: totalOrders,
      completed_orders: completedOrders,
      cancelled_orders: cancelledOrders,
      total_revenue: totalRevenue.toFixed(2),
      average_order_value: avgOrderValue.toFixed(2),
      total_customers: 315,
      new_customers: Math.max(0, Math.round(completedOrders * 0.35)),
      active_products: 64,
    },
    salesTrend: filteredDays.map((d) => ({
      date: d.date,
      orders: d.orders,
      revenue: d.revenue.toFixed(2),
    })),
    statusBreakdown,
    topProducts,
    categorySales,
  };
}