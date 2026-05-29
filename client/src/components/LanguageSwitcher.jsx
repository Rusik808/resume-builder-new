import React from 'react';
import { useTranslation } from 'react-i18next';

const LanguageSwitcher = ({ className = '' }) => {
  const { i18n, t } = useTranslation();

  const currentLang = i18n.language === 'ru' ? 'ru' : 'en';

  const changeLanguage = (lng) => {
    if (lng !== currentLang) {
      i18n.changeLanguage(lng);
    }
  };

  const baseButton =
    'px-2 py-1 text-xs rounded-full border transition-colors min-w-9 text-center';

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      <button
        type="button"
        onClick={() => changeLanguage('ru')}
        className={`${baseButton} ${
          currentLang === 'ru'
            ? 'bg-blue-600 text-white border-blue-600'
            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
        }`}
      >
        {t('language.ru')}
      </button>
      <button
        type="button"
        onClick={() => changeLanguage('en')}
        className={`${baseButton} ${
          currentLang === 'en'
            ? 'bg-blue-600 text-white border-blue-600'
            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
        }`}
      >
        {t('language.en')}
      </button>
    </div>
  );
};

export default LanguageSwitcher;

