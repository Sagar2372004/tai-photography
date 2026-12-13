import { useEffect, useState } from 'react';
import { LanguageContext } from './useLanguage';

export function LanguageProvider({ children }) {
  // Always load Marathi ('mr') by default as requested for Maharashtra rural & village customers
  const [lang, setLang] = useState('mr');

  useEffect(() => {
    document.documentElement.lang = lang === 'mr' ? 'mr' : 'en';
  }, [lang]);

  const toggleLang = () => {
    setLang((prev) => (prev === 'mr' ? 'en' : 'mr'));
  };

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        isMarathi: lang === 'mr',
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}
