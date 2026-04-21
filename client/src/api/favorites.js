import api from './client.js';

export const getFavorites = () => api.get('/favorites');
export const addFavorite = (product_id) => api.post('/favorites', { product_id });
export const removeFavorite = (productId) => api.delete(`/favorites/${productId}`);
