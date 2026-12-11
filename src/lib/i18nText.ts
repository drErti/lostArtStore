export type Lang = 'sq' | 'en';
export interface L10n {
  sq: string;
  en: string;
}

/** Pick the right language from a localized product/config field. */
export const tx = (value: L10n | string | undefined, lang: string): string => {
  if (value === undefined) return '';
  if (typeof value === 'string') return value;
  return lang.startsWith('en') ? value.en : value.sq;
};
