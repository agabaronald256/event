import { Request } from 'express';

export type PaymentInitParams = {
  reference: string;
  amount: number;
  currency: string;
  redirectUrl: string;
  customer: {
    email?: string;
    name?: string;
    phonenumber?: string;
  };
  meta: Record<string, any>;
  description?: string;
  title?: string;
  logo?: string;
};

export type PaymentInitResult = {
  paymentUrl: string;
  reference: string;
};

export type VerifiedPayment = {
  status: 'successful' | 'failed' | 'pending';
  amount: number;
  currency: string;
  providerPaymentId?: string;
  reference?: string;
  meta: {
    eventId?: string;
    ticketType?: string;
    quantity?: number;
    userId?: string;
    [key: string]: any;
  };
};

export type PayoutParams = {
  reference: string;
  amount: number;
  currency: string;
  accountBank: string; // Bank code or mobile money provider (e.g., 'MPS' for MTN, 'ATM' for Airtel)
  accountNumber: string; // Phone number for mobile money or account number for bank
  narration?: string;
  beneficiaryName?: string;
  callbackUrl?: string;
  meta?: Record<string, any>;
};

export type PayoutResult = {
  success: boolean;
  reference?: string;
  transferId?: string;
  status?: string;
  error?: string;
  response?: any;
};

export interface PaymentAdapter {
  initiate(params: PaymentInitParams): Promise<PaymentInitResult>;
  verify(referenceOrId: string): Promise<VerifiedPayment>;
  processWebhook(req: Request): Promise<VerifiedPayment | null>;
  refund(providerPaymentId: string, amount?: number): Promise<{ success: boolean }>;
  transfer(params: PayoutParams): Promise<PayoutResult>;
  verifyTransfer(transferId: string): Promise<PayoutResult>;
}
