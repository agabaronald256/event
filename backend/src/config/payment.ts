import { getLogger } from '../utils/logger';

const log = getLogger('payment.ts');

/**
 * Payment Gateway Configuration
 * 
 * This module validates and exports payment gateway configuration
 * Ensures all required environment variables are set before the application starts
 */

export interface PaymentConfig {
  provider: 'flutterwave';
  flutterwave: {
    publicKey: string;
    secretKey: string;
    webhookSecret: string;
    encryptionKey?: string;
    mode: 'test' | 'live';
  };
}

/**
 * Validates payment configuration and throws error if required variables are missing
 */
export const validatePaymentConfig = (): void => {
  const provider = process.env.PAYMENT_PROVIDER || 'flutterwave';
  
  if (provider === 'flutterwave') {
    const requiredVars = [
      'FLUTTERWAVE_SECRET_KEY',
      'FLUTTERWAVE_PUBLIC_KEY',
      'FLUTTERWAVE_WEBHOOK_SECRET'
    ];

    const missing = requiredVars.filter(varName => !process.env[varName]);

    if (missing.length > 0) {
      throw new Error(
        `Missing required Flutterwave environment variables: ${missing.join(', ')}\n` +
        'Please check your .env file and ensure all required variables are set.\n' +
        'See backend/FLUTTERWAVE_SETUP.md for setup instructions.'
      );
    }

    const mode = process.env.FLUTTERWAVE_MODE || 'test';
    if (mode !== 'test' && mode !== 'live') {
      throw new Error(
        `Invalid FLUTTERWAVE_MODE: ${mode}. Must be 'test' or 'live'.`
      );
    }

    // Warn if using test keys in production
    if (process.env.NODE_ENV === 'production' && mode === 'test') {
      log.warn(
        '⚠️  WARNING: Running in production with Flutterwave TEST mode. ' +
        'Set FLUTTERWAVE_MODE=live for production.'
      );
    }

    // Warn if using live keys in development
    if (process.env.NODE_ENV === 'development' && mode === 'live') {
      log.warn(
        '⚠️  WARNING: Running in development with Flutterwave LIVE mode. ' +
        'Real transactions will be processed!'
      );
    }

    log.info(`✓ Payment gateway configured: Flutterwave (${mode} mode)`);
  }
};

/**
 * Gets the payment configuration
 */
export const getPaymentConfig = (): PaymentConfig => {
  return {
    provider: 'flutterwave',
    flutterwave: {
      publicKey: process.env.FLUTTERWAVE_PUBLIC_KEY || '',
      secretKey: process.env.FLUTTERWAVE_SECRET_KEY || '',
      webhookSecret: process.env.FLUTTERWAVE_WEBHOOK_SECRET || '',
      encryptionKey: process.env.FLUTTERWAVE_ENCRYPTION_KEY,
      mode: (process.env.FLUTTERWAVE_MODE || 'test') as 'test' | 'live'
    }
  };
};

/**
 * Checks if payment gateway is in test mode
 */
export const isTestMode = (): boolean => {
  return (process.env.FLUTTERWAVE_MODE || 'test') === 'test';
};

/**
 * Gets the webhook URL for the current environment
 */
export const getWebhookUrl = (): string => {
  const baseUrl = process.env.API_URL || `http://localhost:${process.env.PORT || 5000}`;
  return `${baseUrl}/api/payments/webhook/flutterwave`;
};
