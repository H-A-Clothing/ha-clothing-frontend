import { apiClient, mockResponse } from "./client";
import { USE_MOCKS } from "../utils/constants";

let MOCK_INQUIRIES = [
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

export function submitContactInquiry(payload) {
  if (USE_MOCKS) {
    const nextId = MOCK_INQUIRIES.length + 1;
    const item = {
      id: nextId,
      referenceCode: `HA-${100000 + nextId}`,
      ...payload,
      status: "new",
      adminReply: null,
      repliedAt: null,
      createdAt: new Date().toISOString(),
    };
    MOCK_INQUIRIES = [item, ...MOCK_INQUIRIES];
    return mockResponse({ inquiry: item });
  }
  return apiClient.post("/contact", payload);
}

export function listContactInquiries(params = {}) {
  if (USE_MOCKS) {
    const items =
      params.status && params.status !== "all"
        ? MOCK_INQUIRIES.filter((i) => i.status === params.status)
        : MOCK_INQUIRIES;
    return mockResponse({ items, total: items.length });
  }
  return apiClient.get("/contact", params);
}

export function updateContactInquiryStatus(id, status) {
  if (USE_MOCKS) {
    MOCK_INQUIRIES = MOCK_INQUIRIES.map((item) =>
      item.id === id ? { ...item, status } : item
    );
    return mockResponse({ inquiry: MOCK_INQUIRIES.find((i) => i.id === id) });
  }
  return apiClient.patch(`/contact/${id}`, { status });
}

export function replyToContactInquiry(id, replyMessage) {
  if (USE_MOCKS) {
    MOCK_INQUIRIES = MOCK_INQUIRIES.map((item) =>
      item.id === id
        ? {
            ...item,
            adminReply: replyMessage,
            repliedAt: new Date().toISOString(),
            status: "resolved",
          }
        : item
    );
    return mockResponse({ inquiry: MOCK_INQUIRIES.find((i) => i.id === id) });
  }
  return apiClient.post(`/contact/${id}/reply`, { replyMessage });
}
