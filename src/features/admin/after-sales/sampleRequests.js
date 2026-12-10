const item = (name, quantity, reason, replacement) => ({ name, quantity, reason, replacement });

export default {
  cancellations: [
    { reference: "CAN-001", order: "HA-1042", date: "2026-12-07", status: "Pending", reason: "Customer placed the order twice." },
    { reference: "CAN-002", order: "HA-1038", date: "2026-12-05", status: "Approved", reason: "Customer entered the wrong delivery address." },
  ],
  returns: [
    { reference: "RET-001", order: "HA-1031", date: "2026-12-06", status: "Pending", items: [
      item("Linen shirt · Sand / M", 1, "Fit was smaller than expected."),
      item("Cotton tee · Ivory / M", 2, "Ordered the wrong size."),
    ] },
    { reference: "RET-002", order: "HA-1029", date: "2026-12-04", status: "Received", items: [
      item("Wide-leg trousers · Black / S", 1, "Fit was larger than expected."),
    ] },
  ],
  exchanges: [
    { reference: "EXC-001", order: "HA-1027", date: "2026-12-06", status: "Pending", items: [
      item("Cotton tee · Lilac / S", 1, "Customer requested a larger size.", "Lilac / M"),
    ] },
    { reference: "EXC-002", order: "HA-1023", date: "2026-12-03", status: "Completed", items: [
      item("Linen shirt · White / L", 1, "Customer requested a different colour.", "Sand / L"),
    ] },
  ],
  refunds: [
    { reference: "REF-001", order: "HA-1038", date: "2026-12-05", status: "Pending", amount: 4950, currency: "LKR" },
    { reference: "REF-002", order: "HA-1020", date: "2026-12-02", status: "Completed", amount: 3750, currency: "LKR" },
  ],
};
