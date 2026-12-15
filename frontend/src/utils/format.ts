export const formatCurrency = (amount: number, currency: string = 'UGX', locale: string = 'en-UG') => {
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      maximumFractionDigits: currency === 'UGX' ? 0 : 2,
    }).format(amount);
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

// Rates are always stored as units of the target currency per 1 UGX.
const DEFAULT_FX_PER_UGX: Record<string, number> = {
  UGX: 1,
  USD: 1 / 3800,
  EUR: 1 / 4100,
  GBP: 1 / 4800,
};
let FX_PER_UGX: Record<string, number> = { ...DEFAULT_FX_PER_UGX };

const loadCachedFxRates = (): void => {
  try {
    const cached = localStorage.getItem('fx_rates_ugx');
    if (!cached) return;

    const parsed = JSON.parse(cached);
    const rates = parsed?.rates;
    if (!rates || typeof rates !== 'object') return;

    const next = { ...DEFAULT_FX_PER_UGX };
    for (const currency of ['USD', 'EUR', 'GBP']) {
      const storedRate = Number(rates[currency]);
      if (!Number.isFinite(storedRate) || storedRate <= 0) continue;

      // Earlier builds cached either API quotes (foreign per UGX) or their
      // reciprocal. Normalize both formats and tag the cache going forward.
      const alreadyNormalized = parsed.rateConvention === 'foreign-per-ugx';
      next[currency] = alreadyNormalized || storedRate < 1 ? storedRate : 1 / storedRate;
    }

    FX_PER_UGX = next;
    localStorage.setItem('fx_rates_ugx', JSON.stringify({
      timestamp: parsed.timestamp || Date.now(),
      rateConvention: 'foreign-per-ugx',
      rates: next,
    }));
  } catch {
    // Keep the safe approximate defaults when browser storage is unavailable.
  }
};

loadCachedFxRates();

export const getSelectedCurrency = (): string => {
  return localStorage.getItem('currency') || 'UGX';
};

export const convertFromUGX = (amountUGX: number, toCurrency: string): number => {
  const rate = FX_PER_UGX[toCurrency];
  if (!Number.isFinite(amountUGX) || !Number.isFinite(rate)) return amountUGX;
  return amountUGX * rate;
};

export const formatUsingSelectedCurrency = (
  amountUGX: number,
  localeMap: Record<string, string> = {},
  selectedCurrency: string = getSelectedCurrency()
) => {
  const currency = selectedCurrency;
  const locale = localeMap[currency] || (currency === 'UGX' ? 'en-UG' : 'en-US');
  const converted = convertFromUGX(amountUGX, currency);
  return formatCurrency(converted, currency, locale);
};

export const refreshFxRates = async (): Promise<void> => {
  try {
    const resp = await fetch('https://open.er-api.com/v6/latest/UGX');
    const data = await resp.json();
    const rates = data?.rates;
    if (data?.result !== 'success' || data?.base_code !== 'UGX' || !rates) {
      throw new Error('Unexpected exchange-rate response');
    }

    const next: Record<string, number> = { UGX: 1 };
    for (const currency of ['USD', 'EUR', 'GBP']) {
      const rate = Number(rates[currency]);
      if (!Number.isFinite(rate) || rate <= 0 || rate >= 1) {
        throw new Error(`Invalid ${currency} per UGX rate`);
      }
      next[currency] = rate;
    }
    FX_PER_UGX = next;
    localStorage.setItem('fx_rates_ugx', JSON.stringify({
      timestamp: Date.now(),
      rateConvention: 'foreign-per-ugx',
      rates: next,
    }));
    window.dispatchEvent(new Event('fxrateschange'));
  } catch {
    loadCachedFxRates();
  }
};
