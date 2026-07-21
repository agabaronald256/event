import { getLogger } from './logger';
import axios from 'axios';

const log = getLogger('currencyService.ts');

/**
 * Exchange rates structure
 */
export interface ExchangeRates {
  base: string;
  rates: Record<string, number>;
  timestamp: number;
}

/**
 * CurrencyService handles currency conversion with caching
 * Implements 24-hour cache expiry and fallback rates
 * 
 * @example
 * ```typescript
 * import { currencyService } from './utils/currencyService';
 * 
 * // Convert 100,000 UGX to USD
 * const amountUSD = await currencyService.convertAmount(100000, 'UGX', 'USD');
 * console.log(`100,000 UGX = ${amountUSD} USD`);
 * 
 * // Get all exchange rates for UGX
 * const rates = await currencyService.getExchangeRates('UGX');
 * console.log('1 UGX =', rates.rates.USD, 'USD');
 * ```
 * 
 * Features:
 * - Automatic caching with 24-hour expiry
 * - Fallback to cached rates on API failure
 * - Hardcoded fallback rates as last resort
 * - Support for UGX, USD, EUR, GBP, KES, TZS, RWF
 */
export class CurrencyService {
  private cache: Map<string, ExchangeRates>;
  private cacheExpiry: number = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
  private lastFetch: number = 0;
  private apiUrl: string;

  constructor() {
    this.cache = new Map();
    // Using exchangerate-api.com as a reliable free API
    // Falls back to exchangerate.host if needed
    this.apiUrl = 'https://open.er-api.com/v6/latest';
  }

  /**
   * Get exchange rates for a base currency
   * Returns cached rates if still valid, otherwise fetches fresh rates
   * Falls back to cached or hardcoded rates on API failure
   */
  async getExchangeRates(baseCurrency: string = 'UGX'): Promise<ExchangeRates> {
    const now = Date.now();

    // Return cached rates if still valid
    if (this.cache.has(baseCurrency) && (now - this.lastFetch) < this.cacheExpiry) {
      return this.cache.get(baseCurrency)!;
    }

    // Fetch fresh rates from API
    try {
      // exchangerate-api.com uses /latest/{base} format
      const url = `${this.apiUrl}/${baseCurrency}`;
      const response = await axios.get(url, {
        timeout: 5000 // 5 second timeout
      });

      // Check if API returned valid data
      if (!response.data || !response.data.rates) {
        throw new Error('Invalid API response format');
      }

      // Filter to only the currencies we need
      const supportedCurrencies = ['USD', 'EUR', 'GBP', 'KES', 'TZS', 'RWF', 'UGX'];
      const filteredRates: Record<string, number> = {};
      
      for (const currency of supportedCurrencies) {
        if (response.data.rates[currency]) {
          filteredRates[currency] = response.data.rates[currency];
        }
      }

      const rates: ExchangeRates = {
        base: baseCurrency,
        rates: filteredRates,
        timestamp: now
      };

      this.cache.set(baseCurrency, rates);
      this.lastFetch = now;

      return rates;
    } catch (error) {
      log.error('Failed to fetch exchange rates', { error });

      // Return cached rates if available (even if expired)
      if (this.cache.has(baseCurrency)) {
        log.info('Using expired cached rates due to API failure');
        return this.cache.get(baseCurrency)!;
      }

      // Fallback rates (approximate values as of design specification)
      log.info('Using fallback exchange rates');
      return this.getFallbackRates(baseCurrency);
    }
  }

  /**
   * Convert an amount from one currency to another
   * Uses current exchange rates with caching
   */
  async convertAmount(
    amount: number,
    fromCurrency: string,
    toCurrency: string
  ): Promise<number> {
    // No conversion needed if currencies are the same
    if (fromCurrency === toCurrency) {
      return amount;
    }

    const rates = await this.getExchangeRates(fromCurrency);
    const rate = rates.rates[toCurrency];

    if (!rate) {
      throw new Error(`Exchange rate not available for ${toCurrency}`);
    }

    // Round to 2 decimal places
    return Math.round(amount * rate * 100) / 100;
  }

  /**
   * Get fallback exchange rates when API is unavailable
   * These are approximate rates and should be updated periodically
   */
  private getFallbackRates(baseCurrency: string): ExchangeRates {
    const now = Date.now();

    // Fallback rates with UGX as base (1 UGX = X currency)
    const ugxRates: Record<string, number> = {
      USD: 0.00026,
      EUR: 0.00024,
      GBP: 0.00021,
      KES: 0.034,
      TZS: 0.61,
      RWF: 0.34,
      UGX: 1.0
    };

    // If base is UGX, return directly
    if (baseCurrency === 'UGX') {
      return {
        base: baseCurrency,
        rates: ugxRates,
        timestamp: now
      };
    }

    // Convert rates to requested base currency
    // Formula: if 1 UGX = 0.00026 USD, then 1 USD = 1/0.00026 UGX
    const baseRate = ugxRates[baseCurrency];
    if (!baseRate) {
      // If base currency not in fallback, default to UGX
      return {
        base: 'UGX',
        rates: ugxRates,
        timestamp: now
      };
    }

    const convertedRates: Record<string, number> = {};
    for (const [currency, rate] of Object.entries(ugxRates)) {
      // Convert from UGX-based rate to new base
      convertedRates[currency] = rate / baseRate;
    }

    return {
      base: baseCurrency,
      rates: convertedRates,
      timestamp: now
    };
  }

  /**
   * Clear the cache (useful for testing or manual refresh)
   */
  clearCache(): void {
    this.cache.clear();
    this.lastFetch = 0;
  }

  /**
   * Get cache status for monitoring
   */
  getCacheStatus(): { size: number; lastFetch: number; age: number } {
    return {
      size: this.cache.size,
      lastFetch: this.lastFetch,
      age: Date.now() - this.lastFetch
    };
  }
}

// Export singleton instance
export const currencyService = new CurrencyService();
