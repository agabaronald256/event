export const formatCurrency = (amount: number, currency: string = 'UGX', locale: string = 'en-UG') => {
  try {
    return new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);
  } catch {
    return `${currency} ${Math.round(amount).toLocaleString()}`;
  }
};

export const formatNumber = (value: number, locale: string = 'en-UG') => {
  try {
    return new Intl.NumberFormat(locale).format(value);
  } catch {
    return Math.round(value).toLocaleString();
  }
};

export const formatDateLong = (date: Date | string, locale: string = 'en-US') => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString(locale, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
};

export const formatTime = (date: Date | string, locale: string = 'en-US') => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit', hour12: true });
};

let FX: Record<string, number> = {
  UGX: 1,
  USD: 3800,
  EUR: 4100,
  GBP: 4800
};

export const getSelectedCurrency = (): string => {
  return localStorage.getItem('currency') || 'UGX';
};

export const convertFromUGX = (amountUGX: number, toCurrency: string): number => {
  const rate = FX[toCurrency] || 1;
  if (toCurrency === 'UGX') return amountUGX;
  return amountUGX / rate;
};

export const formatUsingSelectedCurrency = (amountUGX: number, localeMap: Record<string, string> = {}) => {
  const currency = getSelectedCurrency();
  const locale = localeMap[currency] || (currency === 'UGX' ? 'en-UG' : 'en-US');
  const converted = convertFromUGX(amountUGX, currency);
  return formatCurrency(Math.round(converted), currency, locale);
};

export const refreshFxRates = async (): Promise<void> => {
  try {
    const resp = await fetch('https://open.er-api.com/v6/latest/UGX');
    const data = await resp.json();
    const rates = data?.rates || {};
    const next: Record<string, number> = {
      UGX: 1,
      USD: rates.USD || FX.USD,
      EUR: rates.EUR || FX.EUR,
      GBP: rates.GBP || FX.GBP,
    };
    FX = next;
    localStorage.setItem('fx_rates_ugx', JSON.stringify({ timestamp: Date.now(), rates: next }));
  } catch {
    const cached = localStorage.getItem('fx_rates_ugx');
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (parsed?.rates) FX = parsed.rates;
      } catch {}
    }
  }
};
