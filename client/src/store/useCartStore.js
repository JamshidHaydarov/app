import { create } from 'zustand';
import * as cartApi from '../api/cart.js';

export const useCartStore = create((set, get) => ({
  items: [],
  isLoading: false,

  getItemCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
  getSubtotal: () => get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
  getDistinctRestaurantCount: () => {
    const items = get().items;
    const restaurantIds = new Set(items.map(i => i.restaurant_id).filter(Boolean));
    return restaurantIds.size || 1;
  },
  getDeliveryFee: () => {
    const items = get().items;
    if (items.length === 0) return 0;
    const count = get().getDistinctRestaurantCount();
    if (count >= 3) return 2000000;
    if (count === 2) return 1500000;
    return 1000000;
  },
  getTotal: () => get().getSubtotal() + get().getDeliveryFee(),

  fetchCart: async () => {
    set({ isLoading: true });
    try {
      const { data } = await cartApi.getCart();
      set({ items: data, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  addItem: async (product, quantity = 1) => {
    const items = get().items;
    const existing = items.find(i => i.product_id === product.id);

    if (existing) {
      set({
        items: items.map(i =>
          i.product_id === product.id ? { ...i, quantity: i.quantity + quantity } : i
        )
      });
    } else {
      set({
        items: [...items, {
          id: Date.now(),
          product_id: product.id,
          name: product.name,
          name_uz: product.name_uz,
          name_en: product.name_en,
          price: product.price,
          old_price: product.old_price,
          image_url: product.image_url,
          weight: product.weight,
          restaurant_id: product.restaurant_id,
          restaurant_name: product.restaurant_name,
          restaurant_name_uz: product.restaurant_name_uz,
          restaurant_name_en: product.restaurant_name_en,
          quantity,
        }]
      });
    }
    try {
      await cartApi.addToCart(product.id, quantity);
      // Sync real cart item IDs from server to fix temporary Date.now() IDs
      const { data } = await cartApi.getCart();
      set({ items: data });
    } catch {}
  },

  updateQuantity: async (itemId, quantity) => {
    if (quantity <= 0) return get().removeItem(itemId);
    set({
      items: get().items.map(i => i.id === itemId ? { ...i, quantity } : i)
    });
    try { await cartApi.updateCartItem(itemId, quantity); } catch {}
  },

  removeItem: async (itemId) => {
    set({ items: get().items.filter(i => i.id !== itemId) });
    try { await cartApi.removeFromCart(itemId); } catch {}
  },

  clearCart: async () => {
    set({ items: [] });
    try { await cartApi.clearCart(); } catch {}
  },
}));
