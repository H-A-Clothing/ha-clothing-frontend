export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api'
).replace(/\/$/, '');

export const API_VERSION_PATH = '/v1';
export const TOKEN_STORAGE_KEY = 'ha_token';
