import { createContext, useContext, useEffect, useState } from 'react';
import { TRANSLATIONS } from '../i18n/translations';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    const saved = localStorage.getItem('kizlab_lang');
    return ['en', 'tr', 'fr'].includes(saved) ? saved : 'en';
  });

  useEffect(() => {
    localStorage.setItem('kizlab_lang', language);
    document.documentElement.lang = language;
  }, [language]);

  const dict = TRANSLATIONS[language] || TRANSLATIONS.en;

  function t(path) {
    return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), dict) ?? path;
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage, dict, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
