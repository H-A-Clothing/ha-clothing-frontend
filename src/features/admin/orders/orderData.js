export const orderStatuses = {
  pending_payment: "Pending payment",
  paid: "Paid",
  processing: "Processing",
  dispatched: "Dispatched",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refunded: "Refunded",
};

export const orderPageSize = 5;

async function readOrders() {
  if (import.meta.env.DEV) {
    const { sampleOrders } = await import("../../../api/mocks/order-ops.mock");
    return sampleOrders;
  }
  throw new Error("Orders are unavailable until the staff Orders API is connected.");
}

export async function listOrders() {
  return readOrders();
}

export async function getOrder(id) {
  const orders = await readOrders();
  return orders.find((order) => order.id === id) ?? null;
}
