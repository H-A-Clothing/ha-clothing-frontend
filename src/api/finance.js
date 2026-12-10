// financial management and reporting APIs.
import { apiClient } from "./client";

export const listExpenses = (params) => apiClient.get("/finance", params);
export const getExpense = (id) => apiClient.get(`/finance/${id}`);
export const createExpense = (body) => apiClient.post("/finance", body);
export const updateExpense = (id, body) => apiClient.patch(`/finance/${id}`, body);
export const deleteExpense = (id) => apiClient.delete(`/finance/${id}`);

export const listExpenseCategories = (params) => apiClient.get("/finance/categories", params);
export const createExpenseCategory = (body) => apiClient.post("/finance/categories", body);
export const removeExpenseCategory = (id) => apiClient.delete(`/finance/categories/${id}`);

export const getProfitLossReport = (params) => apiClient.get("/finance/profit-loss", params);
export const getSalesReport = (params) => apiClient.get("/finance/sales-report", params);
export const getProductProfitabilityReport = (params) => apiClient.get("/finance/product-profitability", params);
export const getFinancialTrend = (params) =>
  apiClient.get("/finance/financial-trend", params).then((response) => response?.data ?? response);
