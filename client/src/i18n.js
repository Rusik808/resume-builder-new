import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import ru from './locales/ru.json';

const storedLanguage = typeof window !== 'undefined' ? localStorage.getItem('language') : null;
const fallbackLanguage = 'en';
const initialLanguage = storedLanguage === 'ru' || storedLanguage === 'en' ? storedLanguage : fallbackLanguage;

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      ru: { translation: ru },
    },
    lng: initialLanguage,
    fallbackLng: fallbackLanguage,
    interpolation: {
      escapeValue: false,
    },
  });

i18n.on('languageChanged', (lng) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('language', lng);
  }
});

export default i18n;

