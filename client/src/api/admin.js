import api from './client.js';

export const checkAdmin = () => api.get('/admin/check');
export const getStats = () => api.get('/admin/stats');

export const getAdminProducts = (params) => api.get('/admin/products', { params });
export const createProduct = (data) => api.post('/admin/products', data);
export const updateProduct = (id, data) => api.put(`/admin/products/${id}`, data);
export const deleteProduct = (id) => api.delete(`/admin/products/${id}`);

export const getAdminCategories = () => api.get('/admin/categories');
export const createCategory = (data) => api.post('/admin/categories', data);
export const updateCategory = (id, data) => api.put(`/admin/categories/${id}`, data);
export const deleteCategory = (id) => api.delete(`/admin/categories/${id}`);
export const reorderCategories = (order) => api.put('/admin/categories/reorder', { order });

export const getAdminOrders = (params) => api.get('/admin/orders', { params });
export const updateOrderStatus = (id, status) => api.put(`/admin/orders/${id}/status`, { status });

export const getAdminRestaurants = () => api.get('/admin/restaurants');
export const createRestaurant = (data) => api.post('/admin/restaurants', data);
export const updateRestaurant = (id, data) => api.put(`/admin/restaurants/${id}`, data);
export const deleteRestaurant = (id) => api.delete(`/admin/restaurants/${id}`);

export const getRestaurantAdmins = () => api.get('/admin/restaurant-admins');
export const addRestaurantAdmin = (data) => api.post('/admin/restaurant-admins', data);
export const removeRestaurantAdmin = (id) => api.delete(`/admin/restaurant-admins/${id}`);
