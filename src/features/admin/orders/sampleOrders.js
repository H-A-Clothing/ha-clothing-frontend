const statuses = ["pending_payment", "paid", "processing", "dispatched", "delivered", "cancelled", "refunded"];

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
    placedAt: new Date(Date.UTC(2026, 11, 6 - index, 8)).toISOString(),
    status: statuses[index % statuses.length],
    items: [{ id: 1, product: "Linen Midi Dress", size: "M", colour: "Lilac", quantity, unitPrice, total: subtotal }],
    subtotal,
    discount,
    deliveryFee,
    total: subtotal - discount + deliveryFee,
    delivery: id === 2 ? null : {
      Recipient: "Sample Customer",
      Method: "Standard delivery",
      Address: "12 Example Lane, Colombo, Sri Lanka",
    },
  };
});
