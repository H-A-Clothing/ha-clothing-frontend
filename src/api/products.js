// Product admin API calls: categories, colours, products and variants (Member 4).
import { apiClient } from "./client";

// Categories
export const listCategories = () => apiClient.get("/admin/categories");
export const createCategory = (body) => apiClient.post("/admin/categories", body);
export const updateCategory = (id, body) => apiClient.patch(`/admin/categories/${id}`, body);

// Colours
export const listColors = () => apiClient.get("/admin/colors");
export const createColor = (body) => apiClient.post("/admin/colors", body);
export const updateColor = (id, body) => apiClient.patch(`/admin/colors/${id}`, body);

// Products
export const listProducts = (params) => apiClient.get("/admin/products", params);
export const getProduct = (id) => apiClient.get(`/admin/products/${id}`);
export const createProduct = (body) => apiClient.post("/admin/products", body);
export const updateProduct = (id, body) => apiClient.patch(`/admin/products/${id}`, body);

// Variants (size + colour)
export const listVariants = (productId) => apiClient.get(`/admin/products/${productId}/variants`);
export const createVariant = (productId, body) => apiClient.post(`/admin/products/${productId}/variants`, body);
export const createVariantsBulk = (productId, body) => apiClient.post(`/admin/products/${productId}/variants/bulk`, body);
export const updateVariant = (variantId, body) => apiClient.patch(`/admin/variants/${variantId}`, body);