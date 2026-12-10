// Mock inventory & procurement store for Member 5 (used when VITE_USE_MOCKS !== "false").
// Product designs & categories align with src/api/mocks/catalogue.mock.js.

const STORAGE_KEY = "ha_m5_inventory_state_v1";

const INITIAL_INVENTORY = [
  {
    variantId: 1011,
    productId: 101,
    sku: "HA-POLO-WHT-FS",
    productName: "Polo T-shirt – Rib",
    category: "T-shirts",
    colorName: "White",
    colorHex: "#f5f2ec",
    size: "Free size",
    quantityOnHand: 18,
    quantityReserved: 2,
    lowStockThreshold: 5,
    unitCost: 1850,
    retailPrice: 3450,
    updatedAt: "2026-12-05T10:20:00Z",
  },
  {
    variantId: 1021,
    productId: 102,
    sku: "HA-KNIT-BLK-FS",
    productName: "Knitted Top",
    category: "Tops",
    colorName: "Black",
    colorHex: "#1c1724",
    size: "Free size",
    quantityOnHand: 4,
    quantityReserved: 1,
    lowStockThreshold: 5,
    unitCost: 2100,
    retailPrice: 3900,
    updatedAt: "2026-12-06T09:15:00Z",
  },
  {
    variantId: 1031,
    productId: 103,
    sku: "HA-PRPL-BLS-M",
    productName: "Purple Long Sleeve Blouse",
    category: "Blouses",
    colorName: "Purple",
    colorHex: "#8e6cc9",
    size: "M",
    quantityOnHand: 14,
    quantityReserved: 3,
    lowStockThreshold: 4,
    unitCost: 2650,
    retailPrice: 4850,
    updatedAt: "2026-12-05T14:40:00Z",
  },
  {
    variantId: 1032,
    productId: 103,
    sku: "HA-PRPL-BLS-L",
    productName: "Purple Long Sleeve Blouse",
    category: "Blouses",
    colorName: "Purple",
    colorHex: "#8e6cc9",
    size: "L",
    quantityOnHand: 2,
    quantityReserved: 0,
    lowStockThreshold: 4,
    unitCost: 2650,
    retailPrice: 4850,
    updatedAt: "2026-12-06T11:05:00Z",
  },
  {
    variantId: 1071,
    productId: 107,
    sku: "HA-FLRL-FRK-L",
    productName: "White Floral Frock",
    category: "Dresses & Frocks",
    colorName: "White",
    colorHex: "#f5f2ec",
    size: "L",
    quantityOnHand: 9,
    quantityReserved: 1,
    lowStockThreshold: 3,
    unitCost: 3900,
    retailPrice: 6950,
    updatedAt: "2026-12-04T16:10:00Z",
  },
  {
    variantId: 1072,
    productId: 107,
    sku: "HA-FLRL-FRK-XL",
    productName: "White Floral Frock",
    category: "Dresses & Frocks",
    colorName: "White",
    colorHex: "#f5f2ec",
    size: "XL",
    quantityOnHand: 1,
    quantityReserved: 1,
    lowStockThreshold: 3,
    unitCost: 3900,
    retailPrice: 6950,
    updatedAt: "2026-12-07T08:30:00Z",
  },
  {
    variantId: 1081,
    productId: 108,
    sku: "HA-GRNB-BLS-FS",
    productName: "Green Blue Oversized Blouse",
    category: "Blouses",
    colorName: "Green Blue",
    colorHex: "#3f8f8c",
    size: "Free size",
    quantityOnHand: 12,
    quantityReserved: 0,
    lowStockThreshold: 4,
    unitCost: 2450,
    retailPrice: 4500,
    updatedAt: "2026-12-03T13:20:00Z",
  },
  {
    variantId: 1091,
    productId: 109,
    sku: "HA-LEOP-TOP-M",
    productName: "Leopard Top",
    category: "Tops",
    colorName: "Leopard Print",
    colorHex: "#8a7a6b",
    size: "M",
    quantityOnHand: 3,
    quantityReserved: 0,
    lowStockThreshold: 5,
    unitCost: 2200,
    retailPrice: 4100,
    updatedAt: "2026-12-06T17:00:00Z",
  },
  {
    variantId: 1101,
    productId: 110,
    sku: "HA-WBUT-LCE-L",
    productName: "White Butterfly Lace Top",
    category: "Tops",
    colorName: "White",
    colorHex: "#f5f2ec",
    size: "L",
    quantityOnHand: 16,
    quantityReserved: 2,
    lowStockThreshold: 4,
    unitCost: 2550,
    retailPrice: 4650,
    updatedAt: "2026-12-05T18:12:00Z",
  },
  {
    variantId: 1151,
    productId: 115,
    sku: "HA-BBUT-TOP-FS",
    productName: "Black Butterfly Top",
    category: "Tops",
    colorName: "Black",
    colorHex: "#1c1724",
    size: "Free size",
    quantityOnHand: 22,
    quantityReserved: 4,
    lowStockThreshold: 5,
    unitCost: 1950,
    retailPrice: 3650,
    updatedAt: "2026-12-07T12:45:00Z",
  },
];

const INITIAL_MOVEMENTS = [
  {
    id: 5008,
    variantId: 1072,
    sku: "HA-FLRL-FRK-XL",
    productName: "White Floral Frock (White · XL)",
    type: "reservation",
    quantityChange: -1,
    referenceType: "order",
    referenceId: 94285,
    note: "Held during checkout",
    createdBy: "Checkout Service",
    createdAt: "2026-12-07T08:30:00Z",
  },
  {
    id: 5007,
    variantId: 1151,
    sku: "HA-BBUT-TOP-FS",
    productName: "Black Butterfly Top (Black · Free size)",
    type: "sale",
    quantityChange: -2,
    referenceType: "order",
    referenceId: 94281,
    note: "Payment confirmed via Stripe",
    createdBy: "Checkout Service",
    createdAt: "2026-12-07T12:45:00Z",
  },
  {
    id: 5006,
    variantId: 1032,
    sku: "HA-PRPL-BLS-L",
    productName: "Purple Long Sleeve Blouse (Purple · L)",
    type: "stock_out",
    quantityChange: -1,
    referenceType: "manual",
    referenceId: null,
    note: "Seam defect removed during QC",
    createdBy: "Inventory Manager",
    createdAt: "2026-12-06T11:05:00Z",
  },
  {
    id: 5005,
    variantId: 1101,
    sku: "HA-WBUT-LCE-L",
    productName: "White Butterfly Lace Top (White · L)",
    type: "stock_in",
    quantityChange: 10,
    referenceType: "purchase_order",
    referenceId: 301,
    note: "Received against PO-2026-0301",
    createdBy: "Inventory Manager",
    createdAt: "2026-12-05T18:12:00Z",
  },
  {
    id: 5004,
    variantId: 1011,
    sku: "HA-POLO-WHT-FS",
    productName: "Polo T-shirt – Rib (White · Free size)",
    type: "adjustment",
    quantityChange: 2,
    referenceType: "stock_count",
    referenceId: null,
    note: "Cycle count reconciliation",
    createdBy: "Inventory Manager",
    createdAt: "2026-12-05T10:20:00Z",
  },
  {
    id: 5003,
    variantId: 1021,
    sku: "HA-KNIT-BLK-FS",
    productName: "Knitted Top (Black · Free size)",
    type: "release",
    quantityChange: 1,
    referenceType: "order",
    referenceId: 94270,
    note: "Abandoned checkout reservation expired",
    createdBy: "Checkout Service",
    createdAt: "2026-12-04T15:00:00Z",
  },
];

const INITIAL_SUPPLIERS = [
  {
    id: 1,
    name: "Colombo Atelier Fabrics",
    contactName: "Nadeesha Perera",
    email: "orders@colomboatelier.lk",
    phone: "+94 11 245 8810",
    address: "42 Ward Place, Colombo 07",
    leadTimeDays: 5,
    isActive: true,
    createdAt: "2026-10-12T09:00:00Z",
  },
  {
    id: 2,
    name: "Kandy Silk & Lace Studio",
    contactName: "Ruwan Bandara",
    email: "supply@kandysilk.lk",
    phone: "+94 81 223 4190",
    address: "18 Peradeniya Rd, Kandy",
    leadTimeDays: 7,
    isActive: true,
    createdAt: "2026-10-18T11:30:00Z",
  },
  {
    id: 3,
    name: "Gampaha Knitwear Works",
    contactName: "Dilani Jayawardena",
    email: "dispatch@gampahaknit.lk",
    phone: "+94 33 222 7745",
    address: "105 Negombo Rd, Gampaha",
    leadTimeDays: 4,
    isActive: true,
    createdAt: "2026-11-02T08:15:00Z",
  },
  {
    id: 4,
    name: "Southern Cotton Exports",
    contactName: "Kasun Silva",
    email: "sales@southerncotton.lk",
    phone: "+94 91 224 5502",
    address: "14 Lighthouse St, Galle",
    leadTimeDays: 10,
    isActive: false,
    createdAt: "2026-11-10T14:00:00Z",
  },
];

const INITIAL_PURCHASE_ORDERS = [
  {
    id: 301,
    poNumber: "PO-2026-0301",
    supplierId: 2,
    supplierName: "Kandy Silk & Lace Studio",
    status: "received",
    expectedDate: "2026-12-05",
    notes: "Holiday restock for lace and floral tops",
    createdAt: "2026-11-28T09:00:00Z",
    receivedAt: "2026-12-05T18:12:00Z",
    items: [
      {
        id: 1,
        variantId: 1101,
        sku: "HA-WBUT-LCE-L",
        productName: "White Butterfly Lace Top (White · L)",
        quantityOrdered: 10,
        quantityReceived: 10,
        unitCost: 2550,
      },
    ],
  },
  {
    id: 302,
    poNumber: "PO-2026-0302",
    supplierId: 1,
    supplierName: "Colombo Atelier Fabrics",
    status: "partially_received",
    expectedDate: "2026-12-10",
    notes: "Urgent replenishment for low-stock blouses & frocks",
    createdAt: "2026-12-03T10:30:00Z",
    receivedAt: null,
    items: [
      {
        id: 2,
        variantId: 1032,
        sku: "HA-PRPL-BLS-L",
        productName: "Purple Long Sleeve Blouse (Purple · L)",
        quantityOrdered: 12,
        quantityReceived: 4,
        unitCost: 2650,
      },
      {
        id: 3,
        variantId: 1072,
        sku: "HA-FLRL-FRK-XL",
        productName: "White Floral Frock (White · XL)",
        quantityOrdered: 10,
        quantityReceived: 0,
        unitCost: 3900,
      },
    ],
  },
  {
    id: 303,
    poNumber: "PO-2026-0303",
    supplierId: 3,
    supplierName: "Gampaha Knitwear Works",
    status: "ordered",
    expectedDate: "2026-12-12",
    notes: "Winter knit & leopard top batch",
    createdAt: "2026-12-06T14:15:00Z",
    receivedAt: null,
    items: [
      {
        id: 4,
        variantId: 1021,
        sku: "HA-KNIT-BLK-FS",
        productName: "Knitted Top (Black · Free size)",
        quantityOrdered: 15,
        quantityReceived: 0,
        unitCost: 2100,
      },
      {
        id: 5,
        variantId: 1091,
        sku: "HA-LEOP-TOP-M",
        productName: "Leopard Top (Leopard Print · M)",
        quantityOrdered: 10,
        quantityReceived: 0,
        unitCost: 2200,
      },
    ],
  },
];

function createInitialState() {
  return structuredClone({
    inventory: INITIAL_INVENTORY,
    movements: INITIAL_MOVEMENTS,
    suppliers: INITIAL_SUPPLIERS,
    purchaseOrders: INITIAL_PURCHASE_ORDERS,
    nextIds: { movement: 5009, supplier: 5, po: 304, poItem: 6 },
  });
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    if (!parsed?.inventory || !parsed?.suppliers || !parsed?.purchaseOrders) {
      return createInitialState();
    }
    return parsed;
  } catch {
    return createInitialState();
  }
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted browser modes.
  }
}

function enrichItem(item) {
  const quantityAvailable = item.quantityOnHand - item.quantityReserved;
  let status = "in_stock";
  if (quantityAvailable <= 0) status = "out_of_stock";
  else if (quantityAvailable <= item.lowStockThreshold) status = "low_stock";
  return {
    ...item,
    quantityAvailable,
    status,
    stockValue: item.quantityOnHand * item.unitCost,
    retailValue: item.quantityOnHand * item.retailPrice,
  };
}

function enrichPurchaseOrder(po) {
  const totalCost = po.items.reduce((sum, line) => sum + line.quantityOrdered * line.unitCost, 0);
  const totalOrdered = po.items.reduce((sum, line) => sum + line.quantityOrdered, 0);
  const totalReceived = po.items.reduce((sum, line) => sum + line.quantityReceived, 0);
  return { ...po, totalCost, totalOrdered, totalReceived };
}

export function resetMockInventoryState() {
  const state = createInitialState();
  saveState(state);
  return state;
}

export function mockListInventory({ search = "", category = "", status = "" } = {}) {
  const state = loadState();
  const term = search.trim().toLowerCase();
  const allItems = state.inventory.map(enrichItem);

  const items = allItems.filter((item) => {
    if (category && item.category !== category) return false;
    if (status && item.status !== status) return false;
    if (
      term &&
      !item.sku.toLowerCase().includes(term) &&
      !item.productName.toLowerCase().includes(term) &&
      !item.colorName.toLowerCase().includes(term)
    ) {
      return false;
    }
    return true;
  });

  const summary = allItems.reduce(
    (acc, item) => {
      acc.totalSkus += 1;
      acc.totalOnHand += item.quantityOnHand;
      acc.totalReserved += item.quantityReserved;
      acc.totalAvailable += item.quantityAvailable;
      acc.totalValuation += item.stockValue;
      if (item.status === "low_stock" || item.status === "out_of_stock") acc.alertCount += 1;
      return acc;
    },
    { totalSkus: 0, totalOnHand: 0, totalReserved: 0, totalAvailable: 0, totalValuation: 0, alertCount: 0 }
  );

  const categories = [...new Set(allItems.map((i) => i.category))];
  return { items, summary, categories };
}

export function mockAdjustStock({ variantId, type, quantity, note = "" }) {
  const state = loadState();
  const item = state.inventory.find((row) => row.variantId === Number(variantId));
  if (!item) throw Object.assign(new Error("Variant not found in inventory."), { status: 404 });

  const qty = Number(quantity);
  if (!Number.isInteger(qty) || qty === 0) {
    throw Object.assign(new Error("Quantity must be a non-zero whole number."), { status: 400 });
  }

  let delta = qty;
  if (type === "stock_in") {
    if (qty <= 0) throw Object.assign(new Error("Stock-in quantity must be positive."), { status: 400 });
    delta = qty;
  } else if (type === "stock_out") {
    if (qty <= 0) throw Object.assign(new Error("Stock-out quantity must be positive."), { status: 400 });
    delta = -qty;
  } else if (type !== "adjustment") {
    throw Object.assign(new Error("Unsupported stock movement type."), { status: 400 });
  }

  const nextOnHand = item.quantityOnHand + delta;
  if (nextOnHand < 0) {
    throw Object.assign(new Error("Stock on hand cannot become negative."), { status: 400 });
  }
  if (nextOnHand < item.quantityReserved) {
    throw Object.assign(
      new Error(`Cannot reduce on-hand stock below reserved quantity (${item.quantityReserved}).`),
      { status: 400 }
    );
  }

  const now = new Date().toISOString();
  item.quantityOnHand = nextOnHand;
  item.updatedAt = now;

  state.movements.unshift({
    id: state.nextIds.movement++,
    variantId: item.variantId,
    sku: item.sku,
    productName: `${item.productName} (${item.colorName} · ${item.size})`,
    type,
    quantityChange: delta,
    referenceType: "manual",
    referenceId: null,
    note: note.trim() || (type === "stock_in" ? "Manual stock addition" : type === "stock_out" ? "Manual stock removal" : "Manual stock count adjustment"),
    createdBy: "Inventory Manager",
    createdAt: now,
  });

  saveState(state);
  return enrichItem(item);
}

export function mockUpdateThreshold(variantId, threshold) {
  const state = loadState();
  const item = state.inventory.find((row) => row.variantId === Number(variantId));
  if (!item) throw Object.assign(new Error("Variant not found."), { status: 404 });

  const parsed = Number(threshold);
  if (!Number.isInteger(parsed) || parsed < 0) {
    throw Object.assign(new Error("Low-stock threshold must be 0 or higher."), { status: 400 });
  }

  item.lowStockThreshold = parsed;
  item.updatedAt = new Date().toISOString();
  saveState(state);
  return enrichItem(item);
}

export function mockListMovements({ search = "", type = "" } = {}) {
  const state = loadState();
  const term = search.trim().toLowerCase();
  return state.movements.filter((m) => {
    if (type && m.type !== type) return false;
    if (
      term &&
      !m.sku.toLowerCase().includes(term) &&
      !m.productName.toLowerCase().includes(term) &&
      !(m.note ?? "").toLowerCase().includes(term)
    ) {
      return false;
    }
    return true;
  });
}

export function mockListAlerts() {
  const state = loadState();
  return state.inventory
    .map(enrichItem)
    .filter((item) => item.quantityAvailable <= item.lowStockThreshold)
    .sort((a, b) => a.quantityAvailable - b.quantityAvailable);
}

export function mockListSuppliers({ search = "", activeOnly = false } = {}) {
  const state = loadState();
  const term = search.trim().toLowerCase();
  const poCountBySupplier = state.purchaseOrders.reduce((acc, po) => {
    acc[po.supplierId] = (acc[po.supplierId] ?? 0) + 1;
    return acc;
  }, {});

  return state.suppliers
    .filter((s) => {
      if (activeOnly && !s.isActive) return false;
      if (
        term &&
        !s.name.toLowerCase().includes(term) &&
        !s.contactName.toLowerCase().includes(term) &&
        !s.email.toLowerCase().includes(term)
      ) {
        return false;
      }
      return true;
    })
    .map((s) => ({ ...s, purchaseOrderCount: poCountBySupplier[s.id] ?? 0 }));
}

export function mockSaveSupplier(payload, id = null) {
  const state = loadState();
  const name = payload.name?.trim();
  const email = payload.email?.trim();
  if (!name) throw Object.assign(new Error("Supplier name is required."), { status: 400 });
  if (!email) throw Object.assign(new Error("Supplier email is required."), { status: 400 });

  const leadTimeDays = Number(payload.leadTimeDays ?? 5);
  if (!Number.isInteger(leadTimeDays) || leadTimeDays < 0) {
    throw Object.assign(new Error("Lead time must be a non-negative whole number."), { status: 400 });
  }

  if (id) {
    const existing = state.suppliers.find((s) => s.id === Number(id));
    if (!existing) throw Object.assign(new Error("Supplier not found."), { status: 404 });
    Object.assign(existing, {
      name,
      contactName: payload.contactName?.trim() ?? "",
      email,
      phone: payload.phone?.trim() ?? "",
      address: payload.address?.trim() ?? "",
      leadTimeDays,
      isActive: payload.isActive !== undefined ? Boolean(payload.isActive) : existing.isActive,
    });
    saveState(state);
    return existing;
  }

  const created = {
    id: state.nextIds.supplier++,
    name,
    contactName: payload.contactName?.trim() ?? "",
    email,
    phone: payload.phone?.trim() ?? "",
    address: payload.address?.trim() ?? "",
    leadTimeDays,
    isActive: payload.isActive ?? true,
    createdAt: new Date().toISOString(),
  };
  state.suppliers.unshift(created);
  saveState(state);
  return created;
}

export function mockDeleteSupplier(id) {
  const state = loadState();
  const targetId = Number(id);
  const index = state.suppliers.findIndex((s) => s.id === targetId);
  if (index === -1) throw Object.assign(new Error("Supplier not found."), { status: 404 });

  const hasOpenPo = state.purchaseOrders.some(
    (po) => po.supplierId === targetId && ["draft", "ordered", "partially_received"].includes(po.status)
  );
  if (hasOpenPo) {
    throw Object.assign(
      new Error("Cannot delete a supplier with open purchase orders."),
      { status: 409 }
    );
  }

  const [removed] = state.suppliers.splice(index, 1);
  // Keep historical POs readable even after removing the supplier record.
  state.purchaseOrders.forEach((po) => {
    if (po.supplierId === targetId) po.supplierId = null;
  });
  saveState(state);
  return removed;
}

export function mockListPurchaseOrders({ search = "", status = "" } = {}) {
  const state = loadState();
  const term = search.trim().toLowerCase();
  return state.purchaseOrders
    .filter((po) => {
      if (status && po.status !== status) return false;
      if (
        term &&
        !po.poNumber.toLowerCase().includes(term) &&
        !po.supplierName.toLowerCase().includes(term)
      ) {
        return false;
      }
      return true;
    })
    .map(enrichPurchaseOrder);
}

export function mockCreatePurchaseOrder({ supplierId, expectedDate = "", notes = "", status = "ordered", items = [] }) {
  const state = loadState();
  const supplier = state.suppliers.find((s) => s.id === Number(supplierId));
  if (!supplier) throw Object.assign(new Error("Select a valid supplier."), { status: 400 });
  if (!items.length) throw Object.assign(new Error("Add at least one line item."), { status: 400 });

  const poItems = items.map((line) => {
    const variant = state.inventory.find((v) => v.variantId === Number(line.variantId));
    if (!variant) throw Object.assign(new Error("Selected variant not found."), { status: 400 });
    const qty = Number(line.quantityOrdered);
    const cost = Number(line.unitCost);
    if (!Number.isInteger(qty) || qty <= 0) {
      throw Object.assign(new Error(`Invalid order quantity for ${variant.sku}.`), { status: 400 });
    }
    if (!Number.isFinite(cost) || cost < 0) {
      throw Object.assign(new Error(`Invalid unit cost for ${variant.sku}.`), { status: 400 });
    }
    return {
      id: state.nextIds.poItem++,
      variantId: variant.variantId,
      sku: variant.sku,
      productName: `${variant.productName} (${variant.colorName} · ${variant.size})`,
      quantityOrdered: qty,
      quantityReceived: 0,
      unitCost: cost,
    };
  });

  const poId = state.nextIds.po++;
  const po = {
    id: poId,
    poNumber: `PO-2026-${String(poId).padStart(4, "0")}`,
    supplierId: supplier.id,
    supplierName: supplier.name,
    status: status === "draft" ? "draft" : "ordered",
    expectedDate: expectedDate || null,
    notes: notes.trim(),
    createdAt: new Date().toISOString(),
    receivedAt: null,
    items: poItems,
  };

  state.purchaseOrders.unshift(po);
  saveState(state);
  return enrichPurchaseOrder(po);
}

export function mockUpdatePurchaseOrderStatus(poId, status) {
  const state = loadState();
  const po = state.purchaseOrders.find((p) => p.id === Number(poId));
  if (!po) throw Object.assign(new Error("Purchase order not found."), { status: 404 });
  if (!["draft", "ordered", "cancelled"].includes(status)) {
    throw Object.assign(new Error("Invalid purchase order status transition."), { status: 400 });
  }
  if (po.status === "received" || po.status === "partially_received") {
    throw Object.assign(new Error("Cannot change status after stock has been received."), { status: 400 });
  }
  po.status = status;
  saveState(state);
  return enrichPurchaseOrder(po);
}

export function mockReceivePurchaseOrder(poId, receipts = []) {
  const state = loadState();
  const po = state.purchaseOrders.find((p) => p.id === Number(poId));
  if (!po) throw Object.assign(new Error("Purchase order not found."), { status: 404 });
  if (po.status === "cancelled" || po.status === "received") {
    throw Object.assign(new Error(`Cannot receive stock for a ${po.status} purchase order.`), { status: 400 });
  }

  const validLines = receipts.filter((r) => Number(r.quantity) > 0);
  if (!validLines.length) {
    throw Object.assign(new Error("Enter a positive quantity to receive for at least one item."), { status: 400 });
  }

  const now = new Date().toISOString();

  for (const entry of validLines) {
    const line = po.items.find((i) => i.id === Number(entry.itemId));
    if (!line) throw Object.assign(new Error("Purchase order item not found."), { status: 404 });
    const qty = Number(entry.quantity);
    const remaining = line.quantityOrdered - line.quantityReceived;
    if (!Number.isInteger(qty) || qty <= 0 || qty > remaining) {
      throw Object.assign(
        new Error(`Receive quantity for ${line.sku} must be between 1 and ${remaining}.`),
        { status: 400 }
      );
    }

    const stockRow = state.inventory.find((v) => v.variantId === line.variantId);
    if (stockRow) {
      const prevValue = stockRow.quantityOnHand * stockRow.unitCost;
      const incomingValue = qty * line.unitCost;
      const nextOnHand = stockRow.quantityOnHand + qty;
      // Weighted average unit cost across existing + received stock.
      stockRow.unitCost = nextOnHand > 0 ? Math.round((prevValue + incomingValue) / nextOnHand) : line.unitCost;
      stockRow.quantityOnHand = nextOnHand;
      stockRow.updatedAt = now;
    }

    line.quantityReceived += qty;
    state.movements.unshift({
      id: state.nextIds.movement++,
      variantId: line.variantId,
      sku: line.sku,
      productName: line.productName,
      type: "stock_in",
      quantityChange: qty,
      referenceType: "purchase_order",
      referenceId: po.id,
      note: `Received against ${po.poNumber}`,
      createdBy: "Inventory Manager",
      createdAt: now,
    });
  }

  const allReceived = po.items.every((item) => item.quantityReceived >= item.quantityOrdered);
  po.status = allReceived ? "received" : "partially_received";
  if (allReceived) po.receivedAt = now;

  saveState(state);
  return enrichPurchaseOrder(po);
}

export function mockGetValuationReport({ category = "" } = {}) {
  const state = loadState();
  const enriched = state.inventory
    .map(enrichItem)
    .filter((item) => !category || item.category === category);

  const byCategoryMap = enriched.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = { category: item.category, skus: 0, unitsOnHand: 0, costValue: 0, retailValue: 0 };
    }
    acc[item.category].skus += 1;
    acc[item.category].unitsOnHand += item.quantityOnHand;
    acc[item.category].costValue += item.stockValue;
    acc[item.category].retailValue += item.retailValue;
    return acc;
  }, {});

  const totals = enriched.reduce(
    (acc, item) => {
      acc.totalSkus += 1;
      acc.totalUnitsOnHand += item.quantityOnHand;
      acc.totalUnitsAvailable += item.quantityAvailable;
      acc.totalCostValue += item.stockValue;
      acc.totalRetailValue += item.retailValue;
      return acc;
    },
    { totalSkus: 0, totalUnitsOnHand: 0, totalUnitsAvailable: 0, totalCostValue: 0, totalRetailValue: 0 }
  );
  totals.potentialMargin = totals.totalRetailValue - totals.totalCostValue;

  return {
    totals,
    byCategory: Object.values(byCategoryMap),
    items: enriched,
    categories: [...new Set(state.inventory.map((i) => i.category))],
  };
}
