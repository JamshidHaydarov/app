import { create } from 'zustand';
import * as adminApi from '../api/admin.js';

export const useAdminStore = create((set, get) => ({
  isAdmin: false,
  adminChecked: false,
  isSuperAdmin: false,
  adminRestaurantId: null,
  stats: null,
  statsLoading: false,
  products: [],
  productsLoading: false,
  categories: [],
  categoriesLoading: false,
  orders: [],
  ordersTotal: 0,
  ordersLoading: false,
  restaurants: [],
  restaurantsLoading: false,
  restaurantAdmins: [],

  checkAdmin: async () => {
    try {
      const { data } = await adminApi.checkAdmin();
      set({
        isAdmin: true,
        adminChecked: true,
        isSuperAdmin: !!data.is_super_admin,
        adminRestaurantId: data.restaurant_id || null,
      });
      return true;
    } catch {
      set({ isAdmin: false, adminChecked: true });
      return false;
    }
  },

  fetchStats: async () => {
    set({ statsLoading: true });
    try {
      const { data } = await adminApi.getStats();
      set({ stats: data, statsLoading: false });
    } catch {
      set({ statsLoading: false });
    }
  },

  fetchProducts: async (params = {}) => {
    set({ productsLoading: true });
    try {
      const { data } = await adminApi.getAdminProducts(params);
      set({ products: data, productsLoading: false });
    } catch {
      set({ productsLoading: false });
    }
  },

  createProduct: async (productData) => {
    const { data } = await adminApi.createProduct(productData);
    set(s => ({ products: [...s.products, data] }));
    return data;
  },

  updateProduct: async (id, productData) => {
    const { data } = await adminApi.updateProduct(id, productData);
    set(s => ({ products: s.products.map(p => p.id === id ? data : p) }));
    return data;
  },

  deleteProduct: async (id) => {
    await adminApi.deleteProduct(id);
    set(s => ({ products: s.products.filter(p => p.id !== id) }));
  },

  fetchCategories: async () => {
    set({ categoriesLoading: true });
    try {
      const { data } = await adminApi.getAdminCategories();
      set({ categories: data, categoriesLoading: false });
    } catch {
      set({ categoriesLoading: false });
    }
  },

  createCategory: async (catData) => {
    const { data } = await adminApi.createCategory(catData);
    set(s => ({ categories: [...s.categories, data] }));
    return data;
  },

  updateCategory: async (id, catData) => {
    const { data } = await adminApi.updateCategory(id, catData);
    set(s => ({ categories: s.categories.map(c => c.id === id ? data : c) }));
    return data;
  },

  deleteCategory: async (id) => {
    await adminApi.deleteCategory(id);
    set(s => ({ categories: s.categories.filter(c => c.id !== id) }));
  },

  reorderCategories: async (order) => {
    const { data } = await adminApi.reorderCategories(order);
    set({ categories: data });
  },

  fetchOrders: async (params = {}) => {
    set({ ordersLoading: true });
    try {
      const { data } = await adminApi.getAdminOrders(params);
      set({ orders: data.orders, ordersTotal: data.total, ordersLoading: false });
    } catch {
      set({ ordersLoading: false });
    }
  },

  updateOrderStatus: async (id, status) => {
    const { data } = await adminApi.updateOrderStatus(id, status);
    set(s => ({ orders: s.orders.map(o => o.id === id ? data : o) }));
    return data;
  },

  fetchRestaurants: async () => {
    set({ restaurantsLoading: true });
    try {
      const { data } = await adminApi.getAdminRestaurants();
      set({ restaurants: data, restaurantsLoading: false });
    } catch (e) { set({ restaurantsLoading: false }); }
  },
  createRestaurant: async (restData) => {
    const { data } = await adminApi.createRestaurant(restData);
    set(s => ({ restaurants: [...s.restaurants, data] }));
    return data;
  },
  updateRestaurant: async (id, restData) => {
    const { data } = await adminApi.updateRestaurant(id, restData);
    set(s => ({ restaurants: s.restaurants.map(r => r.id === id ? data : r) }));
    return data;
  },
  deleteRestaurant: async (id) => {
    await adminApi.deleteRestaurant(id);
    set(s => ({ restaurants: s.restaurants.filter(r => r.id !== id) }));
  },

  fetchRestaurantAdmins: async () => {
    try {
      const { data } = await adminApi.getRestaurantAdmins();
      set({ restaurantAdmins: data });
    } catch {}
  },
  addRestaurantAdmin: async (adminData) => {
    const { data } = await adminApi.addRestaurantAdmin(adminData);
    set(s => ({ restaurantAdmins: [data, ...s.restaurantAdmins] }));
    return data;
  },
  removeRestaurantAdmin: async (id) => {
    await adminApi.removeRestaurantAdmin(id);
    set(s => ({ restaurantAdmins: s.restaurantAdmins.filter(a => a.id !== id) }));
  },
}));
