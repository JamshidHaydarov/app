import { create } from 'zustand';

const getInitialLanguage = () => {
  // 1. Check URL param
  const params = new URLSearchParams(window.location.search);
  const urlLang = params.get('lang');
  if (urlLang && ['ru', 'uz', 'en'].includes(urlLang)) return urlLang;

  // 2. Check localStorage
  const stored = localStorage.getItem('lang');
  if (stored && ['ru', 'uz', 'en'].includes(stored)) return stored;

  // 3. Default
  return 'ru';
};

export const useLanguageStore = create((set) => ({
  language: getInitialLanguage(),
  setLanguage: (lang) => {
    localStorage.setItem('lang', lang);
    set({ language: lang });
  },
}));
