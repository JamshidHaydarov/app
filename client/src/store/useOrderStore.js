import { create } from 'zustand';
import * as ordersApi from '../api/orders.js';

export const useOrderStore = create((set) => ({
  orders: [],
  currentOrder: null,
  isLoading: false,

  fetchOrders: async () => {
    set({ isLoading: true });
    try {
      const { data } = await ordersApi.getOrders();
      set({ orders: data, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  fetchOrder: async (id) => {
    set({ isLoading: true });
    try {
      const { data } = await ordersApi.getOrder(id);
      set({ currentOrder: data, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  createOrder: async (orderData) => {
    const { data } = await ordersApi.createOrder(orderData);
    return data;
  },

  cancelOrder: async (id) => {
    await ordersApi.cancelOrder(id);
    set((state) => ({
      orders: state.orders.map(o => o.id === id ? { ...o, status: 'cancelled' } : o),
    }));
  },

  confirmDelivery: async (id) => {
    await ordersApi.confirmDelivery(id);
    set((state) => ({
      currentOrder: state.currentOrder?.id === id ? { ...state.currentOrder, status: 'delivered' } : state.currentOrder,
      orders: state.orders.map(o => o.id === id ? { ...o, status: 'delivered' } : o),
    }));
  },
}));
