// Inventory & Procurement API calls (Member 5).
import { USE_MOCKS } from "../utils/constants";
import { apiClient, mockResponse } from "./client";
import {
  mockAdjustStock,
  mockCreatePurchaseOrder,
  mockDeleteSupplier,
  mockGetValuationReport,
  mockListAlerts,
  mockListInventory,
  mockListMovements,
  mockListPurchaseOrders,
  mockListSuppliers,
  mockReceivePurchaseOrder,
  mockSaveSupplier,
  mockUpdatePurchaseOrderStatus,
  mockUpdateThreshold,
} from "./mocks/inventory.mock";

// ---- Stock overview & adjustments ----
export function listInventory(params = {}) {
  if (USE_MOCKS) return mockResponse(mockListInventory(params));
  return apiClient.get("/inventory", params);
}

export function adjustStock(body) {
  if (USE_MOCKS) return mockResponse(mockAdjustStock(body));
  return apiClient.post("/inventory/adjustments", body);
}

export function updateLowStockThreshold(variantId, lowStockThreshold) {
  if (USE_MOCKS) return mockResponse(mockUpdateThreshold(variantId, lowStockThreshold));
  return apiClient.patch(`/inventory/${variantId}/threshold`, { lowStockThreshold });
}

export function listStockMovements(params = {}) {
  if (USE_MOCKS) return mockResponse(mockListMovements(params));
  return apiClient.get("/inventory/movements", params);
}

export function listLowStockAlerts() {
  if (USE_MOCKS) return mockResponse(mockListAlerts());
  return apiClient.get("/inventory/alerts");
}

// ---- Suppliers ----
export function listSuppliers(params = {}) {
  if (USE_MOCKS) return mockResponse(mockListSuppliers(params));
  return apiClient.get("/inventory/suppliers", params);
}

export function createSupplier(body) {
  if (USE_MOCKS) return mockResponse(mockSaveSupplier(body));
  return apiClient.post("/inventory/suppliers", body);
}

export function updateSupplier(id, body) {
  if (USE_MOCKS) return mockResponse(mockSaveSupplier(body, id));
  return apiClient.patch(`/inventory/suppliers/${id}`, body);
}

export function deleteSupplier(id) {
  if (USE_MOCKS) return mockResponse(mockDeleteSupplier(id));
  return apiClient.delete(`/inventory/suppliers/${id}`);
}

// ---- Purchase Orders & Receiving ----
export function listPurchaseOrders(params = {}) {
  if (USE_MOCKS) return mockResponse(mockListPurchaseOrders(params));
  return apiClient.get("/inventory/purchase-orders", params);
}

export function createPurchaseOrder(body) {
  if (USE_MOCKS) return mockResponse(mockCreatePurchaseOrder(body));
  return apiClient.post("/inventory/purchase-orders", body);
}

export function updatePurchaseOrderStatus(id, status) {
  if (USE_MOCKS) return mockResponse(mockUpdatePurchaseOrderStatus(id, status));
  return apiClient.patch(`/inventory/purchase-orders/${id}/status`, { status });
}

export function receivePurchaseOrder(id, items) {
  if (USE_MOCKS) return mockResponse(mockReceivePurchaseOrder(id, items));
  return apiClient.post(`/inventory/purchase-orders/${id}/receive`, { items });
}

// ---- Valuation Report ----
export function getInventoryValuation(params = {}) {
  if (USE_MOCKS) return mockResponse(mockGetValuationReport(params));
  return apiClient.get("/inventory/valuation", params);
}
