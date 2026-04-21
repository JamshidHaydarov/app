import { create } from 'zustand';
import * as catalogApi from '../api/catalog.js';

export const useCatalogStore = create((set) => ({
  categories: [],
  products: [],
  selectedCategory: null,
  searchQuery: '',
  isLoading: false,

  fetchCategories: async () => {
    try {
      const { data } = await catalogApi.getCategories();
      set({ categories: data });
    } catch {}
  },

  fetchProducts: async (params = {}) => {
    set({ isLoading: true });
    try {
      const { data } = await catalogApi.getProducts(params);
      set({ products: data, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  setSelectedCategory: (categoryId) => set({ selectedCategory: categoryId }),
  setSearchQuery: (query) => set({ searchQuery: query }),
}));
