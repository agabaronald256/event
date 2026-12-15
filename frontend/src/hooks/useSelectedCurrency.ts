import { useEffect, useState } from 'react';
import { getSelectedCurrency } from '../utils/format';

/** Keeps currency-aware UI in sync with the navbar selector and other tabs. */
export const useSelectedCurrency = (): string => {
  const [selection, setSelection] = useState(() => ({ currency: getSelectedCurrency(), revision: 0 }));

  useEffect(() => {
    const syncCurrency = () => setSelection(current => ({
      currency: getSelectedCurrency(),
      revision: current.revision + 1,
    }));
    window.addEventListener('currencychange', syncCurrency);
    window.addEventListener('storage', syncCurrency);
    window.addEventListener('fxrateschange', syncCurrency);
    return () => {
      window.removeEventListener('currencychange', syncCurrency);
      window.removeEventListener('storage', syncCurrency);
      window.removeEventListener('fxrateschange', syncCurrency);
    };
  }, []);

  return selection.currency;
};
