import { FlutterwaveAdapter } from './flutterwaveAdapter';
import { PaymentAdapter } from './types';
import { validatePaymentConfig, getPaymentConfig } from '../config/payment';

export const getPaymentAdapter = (): PaymentAdapter => {
  validatePaymentConfig();
  const cfg = getPaymentConfig();
  const { secretKey, webhookSecret, publicKey, mode } = cfg.flutterwave;
  return new FlutterwaveAdapter(secretKey, webhookSecret, publicKey, mode);
};

export type { PaymentInitParams, PaymentInitResult, VerifiedPayment } from './types';
