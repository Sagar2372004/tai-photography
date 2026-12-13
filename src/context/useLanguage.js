import { createContext, useContext } from 'react';

export const LanguageContext = createContext({
  lang: 'mr',
  setLang: () => {},
  toggleLang: () => {},
  isMarathi: true,
});

export function useLanguage() {
  return useContext(LanguageContext);
}
