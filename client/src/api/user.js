import api from './client.js';

export const getProfile = () => api.get('/users/me');
export const updateProfile = (data) => api.put('/users/me', data);
export const getAddresses = () => api.get('/users/me/addresses');
export const addAddress = (data) => api.post('/users/me/addresses', data);
export const updateAddress = (id, data) => api.put(`/users/me/addresses/${id}`, data);
export const deleteAddress = (id) => api.delete(`/users/me/addresses/${id}`);
export const setDefaultAddress = (id) => api.put(`/users/me/addresses/${id}/default`);
export const updateLanguage = (lang) => api.put('/users/me/language', { language: lang });
