import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en';
import sq from './sq';
import { useSettings } from '../store/settings';

export interface HeadlineSegment {
  t: string;
  /** outlined (stroke only) */
  o?: boolean;
  /** accent colour */
  p?: boolean;
}

void i18n.use(initReactI18next).init({
  resources: { sq: { translation: sq }, en: { translation: en } },
  lng: useSettings.getState().lang,
  fallbackLng: 'sq',
  interpolation: { escapeValue: false },
  returnObjects: true,
});

useSettings.subscribe((s, prev) => {
  if (s.lang !== prev.lang) void i18n.changeLanguage(s.lang);
});

export default i18n;
