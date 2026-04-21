import { create } from 'zustand';
import * as userApi from '../api/user.js';

export const useUserStore = create((set, get) => ({
  profile: null,
  addresses: [],
  loading: false,

  fetchProfile: async () => {
    try {
      const { data } = await userApi.getProfile();
      set({ profile: data });
      return data;
    } catch (e) {
      console.error('fetchProfile error', e);
    }
  },

  updateProfile: async (updates) => {
    try {
      const { data } = await userApi.updateProfile(updates);
      set({ profile: data });
      return data;
    } catch (e) {
      console.error('updateProfile error', e);
    }
  },

  fetchAddresses: async () => {
    try {
      const { data } = await userApi.getAddresses();
      set({ addresses: data });
      return data;
    } catch (e) {
      console.error('fetchAddresses error', e);
    }
  },

  addAddress: async (address) => {
    try {
      const { data } = await userApi.addAddress(address);
      set(s => ({ addresses: [data, ...s.addresses] }));
      return data;
    } catch (e) {
      console.error('addAddress error', e);
    }
  },

  updateAddress: async (id, updates) => {
    try {
      await userApi.updateAddress(id, updates);
      await get().fetchAddresses();
    } catch (e) {
      console.error('updateAddress error', e);
    }
  },

  deleteAddress: async (id) => {
    set(s => ({ addresses: s.addresses.filter(a => a.id !== id) }));
    try {
      await userApi.deleteAddress(id);
    } catch (e) {
      console.error('deleteAddress error', e);
      await get().fetchAddresses();
    }
  },

  setDefaultAddress: async (id) => {
    set(s => ({ addresses: s.addresses.map(a => ({ ...a, is_default: a.id === id ? 1 : 0 })) }));
    try {
      await userApi.setDefaultAddress(id);
    } catch (e) {
      await get().fetchAddresses();
    }
  },

  getDefaultAddress: () => {
    return get().addresses.find(a => a.is_default) || get().addresses[0] || null;
  },
}));
