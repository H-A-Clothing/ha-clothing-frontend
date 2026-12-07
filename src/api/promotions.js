// Promotion and discount code API calls (Member 4).
import { apiClient } from "./client";

export const listPromotions = (params) => apiClient.get("/admin/promotions", params);
export const getPromotion = (id) => apiClient.get(`/admin/promotions/${id}`);
export const createPromotion = (body) => apiClient.post("/admin/promotions", body);
export const updatePromotion = (id, body) => apiClient.patch(`/admin/promotions/${id}`, body);
export const getPromotionPerformance = (id) => apiClient.get(`/admin/promotions/${id}/performance`);

export const listDiscountCodes = (params) => apiClient.get("/admin/discount-codes", params);
export const createDiscountCode = (promotionId, body) => apiClient.post(`/admin/promotions/${promotionId}/codes`, body);
export const updateDiscountCode = (codeId, body) => apiClient.patch(`/admin/discount-codes/${codeId}`, body);

// Used by the cart and checkout pages: { code, items: [{ variant_id, quantity }] }
export const validateCoupon = (body) => apiClient.post("/coupons/validate", body);