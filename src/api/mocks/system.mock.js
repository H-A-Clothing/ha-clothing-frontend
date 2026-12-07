// Stateful mock store for H&A Clothing System Settings & Audit Logs (VITE_USE_MOCKS=true).

let mockSettingsState = {
  store: {
    storeName: "H&A Clothing",
    tagline: "Curated Contemporary Womenswear",
    supportEmail: "support@haclothing.lk",
    phone: "+94 74 387 5049",
    whatsapp: "0743875049",
    address: "Negombo Road, Piduruwella, Kurunegala",
    city: "Kurunegala",
    currency: "LKR",
    businessHours: "Mon - Sat: 9:00 AM - 7:00 PM",
  },
  delivery: {
    standardFee: 350,
    expressFee: 650,
    freeShippingThreshold: 10000,
    estimatedStandardDays: "2-4 Business Days",
    estimatedExpressDays: "1-2 Business Days",
    islandwideDelivery: true,
    deliveryNotes:
      "Orders placed before 2:00 PM are dispatched the same working day.",
  },
  payment: {
    payhereEnabled: true,
    stripeEnabled: true,
    codEnabled: true,
    codMaxOrderAmount: 25000,
    bankTransferEnabled: true,
    bankDetails:
      "Commercial Bank - Kurunegala Branch | A/C: 8001234567 | H&A Clothing (Pvt) Ltd",
    taxRatePercent: 0,
  },
  policies: {
    returnWindowDays: 14,
    returnPolicy:
      "Items may be returned or exchanged within 14 days of delivery in unworn condition with original tags attached.",
    shippingPolicy:
      "Islandwide courier delivery across Sri Lanka. Free standard shipping applies on orders above LKR 10,000.",
    privacyPolicy:
      "H&A Clothing respects your privacy and uses customer data strictly for order fulfillment and customer support.",
    termsOfService:
      "All prices are listed in Sri Lankan Rupees (LKR) and are inclusive of applicable local charges.",
  },
};

const SECTION_LABELS = {
  store: "Store Information",
  delivery: "Delivery & Shipping",
  payment: "Payment Methods",
  policies: "Store Policies",
};

let mockAuditLogs = [
  {
    id: 104,
    actor_email: "senuri@haclothing.lk",
    actor_role: "admin",
    module: "settings",
    action: "UPDATE_DELIVERY_SETTINGS",
    entity_type: "store_settings",
    entity_id: "delivery",
    summary:
      "Updated Delivery & Shipping configuration (Free shipping above LKR 10,000)",
    created_at: "2026-11-28T16:45:00.000Z",
  },
  {
    id: 103,
    actor_email: "senuri@haclothing.lk",
    actor_role: "admin",
    module: "rbac",
    action: "ASSIGN_STAFF_ROLE",
    entity_type: "staff_profiles",
    entity_id: "4",
    summary: "Assigned role 'inventory_manager' to staff member Nethmi Perera",
    created_at: "2026-11-28T14:20:00.000Z",
  },
  {
    id: 102,
    actor_email: "hiruni@haclothing.lk",
    actor_role: "admin",
    module: "settings",
    action: "UPDATE_PAYMENT_SETTINGS",
    entity_type: "store_settings",
    entity_id: "payment",
    summary: "Enabled PayHere, Stripe, and Cash on Delivery (max LKR 25,000)",
    created_at: "2026-11-27T11:10:00.000Z",
  },
  {
    id: 101,
    actor_email: "senuri@haclothing.lk",
    actor_role: "admin",
    module: "settings",
    action: "UPDATE_STORE_SETTINGS",
    entity_type: "store_settings",
    entity_id: "store",
    summary:
      "Configured Kurunegala flagship address and WhatsApp contact (0743875049)",
    created_at: "2026-11-26T09:30:00.000Z",
  },
];

export function getMockSystemSettings() {
  return structuredClone(mockSettingsState);
}

export function updateMockSystemSettingsSection(section, config) {
  mockSettingsState = {
    ...mockSettingsState,
    [section]: {
      ...mockSettingsState[section],
      ...config,
    },
  };

  mockAuditLogs = [
    {
      id: Date.now(),
      actor_email: "senuri@haclothing.lk",
      actor_role: "admin",
      module: "settings",
      action: `UPDATE_${section.toUpperCase()}_SETTINGS`,
      entity_type: "store_settings",
      entity_id: section,
      summary: `Updated ${SECTION_LABELS[section] || section} configuration`,
      created_at: new Date().toISOString(),
    },
    ...mockAuditLogs,
  ];

  return {
    updatedSection: {
      section,
      config: structuredClone(mockSettingsState[section]),
      updated_at: new Date().toISOString(),
    },
    settings: structuredClone(mockSettingsState),
  };
}

export function getMockAuditLogs({
  module = "",
  search = "",
  limit = 25,
  offset = 0,
} = {}) {
  const cleanSearch = search.trim().toLowerCase();
  const filtered = mockAuditLogs.filter((entry) => {
    if (module && module !== "all" && entry.module !== module) return false;
    if (cleanSearch) {
      const hay =
        `${entry.summary} ${entry.action} ${entry.actor_email}`.toLowerCase();
      if (!hay.includes(cleanSearch)) return false;
    }
    return true;
  });

  return {
    items: filtered.slice(offset, offset + limit),
    total: filtered.length,
    limit,
    offset,
  };
}
