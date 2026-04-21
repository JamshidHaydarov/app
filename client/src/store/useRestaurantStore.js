import { create } from 'zustand';
import * as restaurantApi from '../api/restaurants.js';

export const useRestaurantStore = create((set) => ({
  restaurants: [],
  selectedRestaurant: null,
  restaurantCategories: [],
  restaurantProducts: [],
  isLoading: false,

  fetchRestaurants: async () => {
    try {
      const { data } = await restaurantApi.getRestaurants();
      set({ restaurants: data });
    } catch (e) {
      console.error('Failed to fetch restaurants:', e);
    }
  },

  fetchRestaurant: async (id) => {
    set({ isLoading: true });
    try {
      const { data } = await restaurantApi.getRestaurant(id);
      set({ selectedRestaurant: data, isLoading: false });
    } catch (e) {
      set({ isLoading: false });
    }
  },

  fetchRestaurantProducts: async (id, params = {}) => {
    set({ isLoading: true });
    try {
      const { data } = await restaurantApi.getRestaurantProducts(id, params);
      set({ restaurantProducts: data, isLoading: false });
    } catch (e) {
      set({ isLoading: false });
    }
  },

  fetchRestaurantCategories: async (id) => {
    try {
      const { data } = await restaurantApi.getRestaurantCategories(id);
      set({ restaurantCategories: data });
    } catch (e) {
      console.error('Failed to fetch restaurant categories:', e);
    }
  },

  setSelectedRestaurant: (restaurant) => set({ selectedRestaurant: restaurant }),
}));
