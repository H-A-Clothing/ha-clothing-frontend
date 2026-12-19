// Order operations API calls.
import { USE_MOCKS } from "../utils/constants";
import { apiClient, mockResponse } from "./client";
import { mockGetAdminOrder, mockListAdminOrders } from "./mocks/order-ops.mock";

export function listAdminOrders(params = {}) {
  if (USE_MOCKS) return mockResponse(mockListAdminOrders(params));
  return apiClient.get("/admin/orders", params);
}

// async so the mock's "not found" error rejects like a real API error.
export async function getAdminOrder(id) {
  if (USE_MOCKS) return mockResponse(mockGetAdminOrder(id));
  return apiClient.get(`/admin/orders/${id}`);
}
