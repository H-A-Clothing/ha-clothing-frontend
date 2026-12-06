import { http } from "./accountHttp";

// ---------- auth ----------
export const register = (data) => http.post("/auth/register", data, { auth: false });
export const login = (data) => http.post("/auth/login", data, { auth: false });
export const forgotPassword = (email) =>
  http.post("/auth/forgot-password", { email }, { auth: false });
export const resetPassword = (token, password) =>
  http.post("/auth/reset-password", { token, password }, { auth: false });

// ---------- profile ----------
export const getMe = () => http.get("/customers/me");
export const updateMe = (data) => http.patch("/customers/me", data);

// ---------- addresses ----------
export const listAddresses = () => http.get("/customers/me/addresses");
export const createAddress = (data) => http.post("/customers/me/addresses", data);
export const updateAddress = (id, data) => http.patch(`/customers/me/addresses/${id}`, data);
export const deleteAddress = (id) => http.delete(`/customers/me/addresses/${id}`);

// ---------- orders and after-sales ----------
export const listOrders = (params) => http.get("/customers/me/orders", { params });
export const getOrder = (id) => http.get(`/customers/me/orders/${id}`);
export const cancelOrder = (id, reason) =>
  http.post(`/customers/me/orders/${id}/cancel`, { reason });

// ---------- reviews ----------
export const listReviews = () => http.get("/customers/me/reviews");
export const createReview = (data) => http.post("/customers/me/reviews", data);
export const listReviewable = () => http.get("/customers/me/reviews/pending");
