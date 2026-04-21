import api from './client.js';

export const getRestaurants = () => api.get('/restaurants');
export const getRestaurant = (id) => api.get(`/restaurants/${id}`);
export const getRestaurantProducts = (id, params) => api.get(`/restaurants/${id}/products`, { params });
export const getRestaurantCategories = (id) => api.get(`/restaurants/${id}/categories`);
