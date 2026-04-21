import { useLanguageStore } from '../store/useLanguageStore.js';
import { translations } from './translations.js';

export function useTranslation() {
  const language = useLanguageStore(s => s.language);
  const t = (key) => translations[language]?.[key] || translations.ru[key] || key;
  return { t, language };
}
