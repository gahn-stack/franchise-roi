type Locale = 'de' | 'en';

export function formatCurrency(value: number, locale: Locale = 'de'): string {
  return value.toLocaleString(locale === 'de' ? 'de-DE' : 'en-US', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}

export function formatPercent(value: number, locale: Locale = 'de'): string {
  if (locale === 'de') {
    return `${value.toLocaleString('de-DE', { minimumFractionDigits: 0, maximumFractionDigits: 1 })} %`;
  }
  return `${value.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 1 })}%`;
}

export function formatNumber(value: number, locale: Locale = 'de'): string {
  return value.toLocaleString(locale === 'de' ? 'de-DE' : 'en-US');
}

export function formatMonth(month: number | null, locale: Locale = 'de'): string {
  if (month === null) {
    return locale === 'de' ? 'Nicht in 3 Jahren' : 'Not in 3 years';
  }
  return locale === 'de' ? `Monat ${month}` : `Month ${month}`;
}
