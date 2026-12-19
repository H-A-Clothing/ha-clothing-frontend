// Mock admin orders for Member 6 (used when VITE_USE_MOCKS !== "false").
// Shapes match the backend: ids and money values are strings.
import { ApiError } from "../client";

const statuses = ["pending_payment", "paid", "processing", "dispatched", "delivered", "cancelled", "refunded"];
const customerEmail = "sample.customer@example.com";

const toMoney = (amount) => amount.toFixed(2);

export const sampleOrders = Array.from({ length: 14 }, (_, index) => {
  const id = index + 1;
  const quantity = (index % 2) + 1;
  const unitPrice = 4200;
  const subtotal = quantity * unitPrice;
  const discount = index % 3 === 0 ? 500 : 0;
  const deliveryFee = 350;

  return {
    id: String(id),
    number: `HA-DEMO-${1001 + index}`,
    customerEmail,
    placedAt: new Date(Date.UTC(2026, 11, 6 - index, 8)).toISOString(),
    status: statuses[index % statuses.length],
    items: [{
      id: "1",
      product: "Linen Midi Dress",
      sku: "HA-DEMO-LILAC-M",
      size: "M",
      colour: "Lilac",
      quantity,
      unitPrice: toMoney(unitPrice),
      total: toMoney(subtotal),
    }],
    subtotal: toMoney(subtotal),
    discount: toMoney(discount),
    deliveryFee: toMoney(deliveryFee),
    taxAmount: toMoney(0),
    total: toMoney(subtotal - discount + deliveryFee),
    currency: "LKR",
    delivery: id === 2 ? null : {
      Recipient: "Sample Customer",
      Method: "Standard delivery",
      Address: "12 Example Lane, Colombo, Sri Lanka",
      Email: customerEmail,
    },
  };
});

function toListItem({ id, number, customerEmail, placedAt, status, total, currency }) {
  return { id, number, customerEmail, placedAt, status, total, currency };
}

export function mockListAdminOrders({ page = 1, limit = 20, status } = {}) {
  const matches = sampleOrders.filter((order) => !status || order.status === status);
  const start = (page - 1) * limit;

  return {
    orders: matches.slice(start, start + limit).map(toListItem),
    pagination: { page, limit, total: matches.length },
  };
}

export function mockGetAdminOrder(id) {
  const order = sampleOrders.find((item) => item.id === String(id));
  if (!order) throw new ApiError(404, "Order not found");
  return { order };
}
