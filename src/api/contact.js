import { apiClient, mockResponse } from "./client";
import { USE_MOCKS } from "../utils/constants";

const STORAGE_KEY = "ha_mock_contact_inquiries";

const DEFAULT_INQUIRIES = [
  {
    id: 1,
    referenceCode: "HA-100001",
    fullName: "Nethmi Perera",
    email: "nethmi.perera@example.com",
    topic: "Order & Delivery",
    orderNumber: "ORD-1024",
    message: "Hi, I placed an order yesterday for a linen blouse. Could you confirm if it will arrive in Kandy before Friday?",
    status: "new",
    adminReply: null,
    repliedAt: null,
    createdAt: new Date(Date.now() - 3600 * 1000 * 3).toISOString(),
  },
  {
    id: 2,
    referenceCode: "HA-100002",
    fullName: "Kavindi Silva",
    email: "kavindi.silva@example.com",
    topic: "Size & Fit Advice",
    orderNumber: null,
    message: "Could you share the exact bust and length measurements for the Kurunegala Midi Dress in Size M?",
    status: "resolved",
    adminReply: "Hi Kavindi, Size M has a 38-inch bust and 44-inch length. Both ivory and sage colours are currently in stock!",
    repliedAt: new Date(Date.now() - 3600 * 1000 * 24).toISOString(),
    createdAt: new Date(Date.now() - 3600 * 1000 * 28).toISOString(),
  },
];

function readMockStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* ignore storage errors */
  }
  return [...DEFAULT_INQUIRIES];
}

function writeMockStore(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    /* ignore storage errors */
  }
}

export function submitContactInquiry(payload) {
  if (USE_MOCKS) {
    const current = readMockStore();
    const maxId = current.reduce((max, item) => Math.max(max, item.id), 0);
    const nextId = maxId + 1;
    const item = {
      id: nextId,
      referenceCode: `HA-${100000 + nextId}`,
      ...payload,
      status: "new",
      adminReply: null,
      repliedAt: null,
      createdAt: new Date().toISOString(),
    };
    writeMockStore([item, ...current]);
    return mockResponse({ inquiry: item });
  }
  return apiClient.post("/contact", payload);
}

export function listContactInquiries(params = {}) {
  if (USE_MOCKS) {
    const current = readMockStore();
    const items =
      params.status && params.status !== "all"
        ? current.filter((i) => i.status === params.status)
        : current;
    return mockResponse({ items, total: items.length });
  }
  return apiClient.get("/contact", params);
}

export function updateContactInquiryStatus(id, status) {
  if (USE_MOCKS) {
    const updatedList = readMockStore().map((item) =>
      item.id === id ? { ...item, status } : item
    );
    writeMockStore(updatedList);
    return mockResponse({ inquiry: updatedList.find((i) => i.id === id) });
  }
  return apiClient.patch(`/contact/${id}`, { status });
}

export function replyToContactInquiry(id, replyMessage) {
  if (USE_MOCKS) {
    const updatedList = readMockStore().map((item) =>
      item.id === id
        ? {
            ...item,
            adminReply: replyMessage,
            repliedAt: new Date().toISOString(),
            status: "resolved",
          }
        : item
    );
    writeMockStore(updatedList);
    return mockResponse({ inquiry: updatedList.find((i) => i.id === id) });
  }
  return apiClient.post(`/contact/${id}/reply`, { replyMessage });
}
