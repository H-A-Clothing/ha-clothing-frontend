// Product admin API calls: categories, colours, products and variants (Member 4).
import { API_BASE_URL } from "../utils/constants";
import { ApiError, apiClient } from "./client";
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
export const deleteProduct = (id) => apiClient.delete(`/admin/products/${id}`);

// Variants (size + colour)
export const listVariants = (productId) => apiClient.get(`/admin/products/${productId}/variants`);
export const createVariant = (productId, body) => apiClient.post(`/admin/products/${productId}/variants`, body);
export const createVariantsBulk = (productId, body) => apiClient.post(`/admin/products/${productId}/variants/bulk`, body);
export const updateVariant = (variantId, body) => apiClient.patch(`/admin/variants/${variantId}`, body);


// Photos. Upload sends a multipart form, which the shared JSON client cannot do, so it has its own request.
export async function uploadProductImages(productId, files, { colorId, altText } = {}) {
  const form = new FormData();
  Array.from(files).forEach((file) => form.append("images", file));
  if (colorId) form.append("color_id", String(colorId));
  if (altText) form.append("alt_text", altText);

  const headers = {}; // no Content-Type here: the browser adds the multipart boundary
  const token = localStorage.getItem("token");
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}/admin/products/${productId}/images`, { method: "POST", headers, body: form });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(response.status, data?.message ?? "Upload failed", data?.details);
  return data;
}
export const updateProductImage = (imageId, body) => apiClient.patch(`/admin/images/${imageId}`, body);
export const deleteProductImage = (imageId) => apiClient.delete(`/admin/images/${imageId}`);