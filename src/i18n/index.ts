import { EN_DICTIONARY, type SillageDictionary } from './en';

export type SupportedLocale = 'en';

const DICTIONARIES: Record<SupportedLocale, SillageDictionary> = {
  en: EN_DICTIONARY,
};

export function getDictionary(locale: SupportedLocale = 'en'): SillageDictionary {
  return DICTIONARIES[locale] ?? EN_DICTIONARY;
}

export type { SillageDictionary };
