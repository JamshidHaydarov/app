import api from './client.js';

export const getCategories = () => api.get('/categories');
export const getProducts = (params) => api.get('/products', { params });
export const getProduct = (id) => api.get(`/products/${id}`);
export const searchProducts = (q) => api.get('/products/search', { params: { q } });
