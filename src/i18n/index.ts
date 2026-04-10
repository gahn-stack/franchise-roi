import { createI18n, type Locale } from 'vue-i18n';
import de from './locales/de';
import en from './locales/en';

const savedLocale = (
  typeof localStorage !== 'undefined'
    ? localStorage.getItem('myspa-franchise-roi-locale') || 'de'
    : 'de'
) as Locale;

const i18n = createI18n({
  legacy: false,
  locale: savedLocale,
  fallbackLocale: 'de',
  messages: { de, en },
});

export function setLocale(locale: 'de' | 'en') {
  i18n.global.locale.value = locale;
  localStorage.setItem('myspa-franchise-roi-locale', locale);
}

export default i18n;
