import { api } from './client.js';

// ---------- auth ----------
export const register = (data) => api.post('/auth/register', data, { auth: false });
export const login = (data) => api.post('/auth/login', data, { auth: false });
export const forgotPassword = (email) =>
  api.post('/auth/forgot-password', { email }, { auth: false });
export const resetPassword = (token, password) =>
  api.post('/auth/reset-password', { token, password }, { auth: false });

// ---------- profile ----------
export const getMe = () => api.get('/customers/me');
export const updateMe = (data) => api.patch('/customers/me', data);

// ---------- addresses ----------
export const listAddresses = () => api.get('/customers/me/addresses');
export const createAddress = (data) => api.post('/customers/me/addresses', data);
export const updateAddress = (id, data) => api.patch(`/customers/me/addresses/${id}`, data);
export const deleteAddress = (id) => api.delete(`/customers/me/addresses/${id}`);

// ---------- orders and after-sales ----------
export const listOrders = (params) => api.get('/customers/me/orders', { params });
export const getOrder = (id) => api.get(`/customers/me/orders/${id}`);
export const cancelOrder = (id, reason) =>
  api.post(`/customers/me/orders/${id}/cancel`, { reason });
export const requestReturn = (id, data) => api.post(`/customers/me/orders/${id}/returns`, data);
export const listCancellations = () => api.get('/customers/me/cancellations');
export const listReturns = () => api.get('/customers/me/returns');
export const listRefunds = () => api.get('/customers/me/refunds');

// ---------- reviews ----------
export const listReviews = () => api.get('/customers/me/reviews');
export const createReview = (data) => api.post('/customers/me/reviews', data);
