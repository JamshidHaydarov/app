import { create } from 'zustand';
import * as favoritesApi from '../api/favorites.js';

export const useFavoritesStore = create((set, get) => ({
  favorites: [],
  favoriteIds: new Set(),
  isLoading: false,

  fetchFavorites: async () => {
    set({ isLoading: true });
    try {
      const { data } = await favoritesApi.getFavorites();
      set({
        favorites: data,
        favoriteIds: new Set(data.map(f => f.product_id || f.id)),
        isLoading: false,
      });
    } catch {
      set({ isLoading: false });
    }
  },

  toggleFavorite: async (productId) => {
    const ids = get().favoriteIds;
    const newIds = new Set(ids);
    if (ids.has(productId)) {
      newIds.delete(productId);
      set({
        favoriteIds: newIds,
        favorites: get().favorites.filter(f => (f.product_id || f.id) !== productId),
      });
      try { await favoritesApi.removeFavorite(productId); } catch {
        await get().fetchFavorites();
      }
    } else {
      newIds.add(productId);
      set({ favoriteIds: newIds });
      try {
        await favoritesApi.addFavorite(productId);
      } catch {
        await get().fetchFavorites();
      }
    }
  },
}));
