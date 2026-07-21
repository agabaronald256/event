import { getLogger } from '../utils/logger';
import axios from 'axios';
import { Request } from 'express';
import { PaymentAdapter, PaymentInitParams, PaymentInitResult, VerifiedPayment, PayoutParams, PayoutResult } from './types';

const log = getLogger('flutterwaveAdapter.ts');

const FLUTTERWAVE_BASE_URL = 'https://api.flutterwave.com/v3';

export class FlutterwaveAdapter implements PaymentAdapter {
  private secretKey: string;
  private webhookSecret?: string;
  private publicKey: string;
  private baseUrl: string;
  private mode: 'test' | 'live';

  constructor(secretKey: string, webhookSecret?: string, publicKey?: string, mode?: 'test' | 'live') {
    this.secretKey = secretKey;
    this.webhookSecret = webhookSecret;
    this.publicKey = publicKey || '';
    this.mode = mode || 'test';
    this.baseUrl = FLUTTERWAVE_BASE_URL;
    
    // Log configuration mode (without exposing keys)
    log.info(`Flutterwave adapter initialized in ${this.mode} mode`);
  }

  async initiate(params: PaymentInitParams): Promise<PaymentInitResult> {
    try {
      const payload = {
        tx_ref: params.reference,
        amount: params.amount,
        currency: params.currency,
        redirect_url: params.redirectUrl,
        customer: {
          email: params.customer.email || '',
          name: params.customer.name || '',
          phonenumber: params.customer.phonenumber || ''
        },
        customizations: {
          title: params.title || 'Evince Events',
          description: params.description || 'Event Ticket Purchase',
          logo: params.logo || 'https://evinceevents.com/logo.png'
        },
        meta: params.meta,
        payment_options: 'card,mobilemoney,ussd,banktransfer'
      };

      log.info(`Initiating Flutterwave payment in ${this.mode} mode for reference: ${params.reference}`);

      const response = await axios.post(
        `${this.baseUrl}/payments`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${this.secretKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.status !== 'success') {
        throw new Error(`Flutterwave payment initiation failed: ${response.data.message}`);
      }

      return {
        paymentUrl: response.data.data.link,
        reference: params.reference
      };
    } catch (error: any) {
      log.error('Flutterwave payment initiation error', { error: error.response?.data || error.message });
      throw new Error(`Failed to initiate payment: ${error.response?.data?.message || error.message}`);
    }
  }

  async verify(referenceOrId: string): Promise<VerifiedPayment> {
    try {
      log.info(`Verifying Flutterwave transaction: ${referenceOrId}`);
      
      const url = `${this.baseUrl}/transactions/${referenceOrId}/verify`;
      const response = await axios.get(url, {
        headers: { 
          Authorization: `Bearer ${this.secretKey}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.data.status !== 'success') {
        throw new Error(`Flutterwave verification failed: ${response.data.message}`);
      }

      const data = response.data.data;
      
      // Map Flutterwave status to our standard status
      let status: 'successful' | 'failed' | 'pending' = 'failed';
      if (data.status === 'successful') {
        status = 'successful';
      } else if (data.status === 'pending') {
        status = 'pending';
      }

      return {
        status,
        amount: data.amount,
        currency: data.currency,
        providerPaymentId: data.id?.toString(),
        reference: data.tx_ref,
        meta: data.meta || {}
      };
    } catch (error: any) {
      log.error('Flutterwave verification error', { error: error.response?.data || error.message });
      throw new Error(`Failed to verify payment: ${error.response?.data?.message || error.message}`);
    }
  }

  async processWebhook(req: Request): Promise<VerifiedPayment | null> {
    try {
      // Verify webhook signature
      const signature = req.headers['verif-hash'] as string;
      
      if (!this.webhookSecret) {
        log.error('Webhook secret not configured');
        return null;
      }

      if (!signature) {
        log.error('Webhook signature missing');
        return null;
      }

      // Verify the signature matches our webhook secret
      if (signature !== this.webhookSecret) {
        log.error('Invalid webhook signature');
        return null;
      }

      const payload: any = req.body || {};
      
      // Flutterwave sends different event types
      if (payload.event !== 'charge.completed') {
        log.info(`Ignoring webhook event: ${payload.event}`);
        return null;
      }

      const data = payload.data || {};

      // Only process successful payments
      if (data.status !== 'successful') {
        log.info(`Webhook received for non-successful payment: ${data.status}`);
        return null;
      }

      log.info(`Processing webhook for transaction: ${data.tx_ref}`);

      // Map Flutterwave status to our standard status
      let status: 'successful' | 'failed' | 'pending' = 'failed';
      if (data.status === 'successful') {
        status = 'successful';
      } else if (data.status === 'pending') {
        status = 'pending';
      }

      return {
        status,
        amount: data.amount,
        currency: data.currency || 'UGX',
        providerPaymentId: data.id?.toString(),
        reference: data.tx_ref,
        meta: data.meta || {}
      };
    } catch (error: any) {
      log.error('Webhook processing error', { error: error.message });
      return null;
    }
  }

  async refund(providerPaymentId: string, amount?: number): Promise<{ success: boolean }> {
    try {
      log.info(`Initiating refund for transaction: ${providerPaymentId}${amount ? ` (amount: ${amount})` : ''}`);
      
      const url = `${this.baseUrl}/transactions/${providerPaymentId}/refund`;
      const payload: any = {};
      
      // If amount is specified, it's a partial refund
      if (amount && amount > 0) {
        payload.amount = amount;
      }
      
      const response = await axios.post(url, payload, {
        headers: { 
          Authorization: `Bearer ${this.secretKey}`, 
          'Content-Type': 'application/json' 
        }
      });
      
      const status = response.data?.status || 'error';
      const success = status === 'success';
      
      if (success) {
        log.info(`Refund successful for transaction: ${providerPaymentId}`);
      } else {
        log.error(`Refund failed for transaction: ${providerPaymentId}`, { error: response.data });
      }
      
      return { success };
    } catch (error: any) {
      log.error('Refund error', { error: error.response?.data || error.message });
      return { success: false };
    }
  }

  /**
   * Get payment details from Flutterwave
   */
  async getPaymentDetails(transactionId: string): Promise<any> {
    try {
      const response = await axios.get(
        `${this.baseUrl}/transactions/${transactionId}/verify`,
        {
          headers: {
            Authorization: `Bearer ${this.secretKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return response.data.data;
    } catch (error: any) {
      log.error('Get payment details error', { error: error.response?.data || error.message });
      throw new Error(`Failed to get payment details: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Initiate a transfer/payout to a bank account or mobile money wallet
   * Supports MTN Mobile Money, Airtel Money, bank transfers, etc.
   * 
   * Bank codes for mobile money:
   * - MPS: MTN Mobile Money
   * - ATM: Airtel Money
   * - For bank transfers, use the specific bank code
   */
  async transfer(params: PayoutParams): Promise<PayoutResult> {
    try {
      log.info(`Initiating transfer in ${this.mode} mode for reference: ${params.reference}`);

      const payload = {
        account_bank: params.accountBank,
        account_number: params.accountNumber,
        amount: params.amount,
        currency: params.currency,
        narration: params.narration || 'Payout from Evince Events',
        reference: params.reference,
        callback_url: params.callbackUrl,
        debit_currency: params.currency,
        beneficiary_name: params.beneficiaryName,
        meta: params.meta
      };

      const response = await axios.post(
        `${this.baseUrl}/transfers`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${this.secretKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.status !== 'success') {
        log.error(`Transfer initiation failed`, { error: response.data });
        return {
          success: false,
          error: response.data.message || 'Transfer initiation failed',
          response: response.data
        };
      }

      const data = response.data.data;
      log.info(`Transfer initiated successfully: ${data.id}`);

      return {
        success: true,
        reference: params.reference,
        transferId: data.id?.toString(),
        status: data.status,
        response: response.data
      };
    } catch (error: any) {
      log.error('Transfer initiation error', { error: error.response?.data || error.message });
      return {
        success: false,
        error: error.response?.data?.message || error.message,
        response: error.response?.data
      };
    }
  }

  /**
   * Verify the status of a transfer
   */
  async verifyTransfer(transferId: string): Promise<PayoutResult> {
    try {
      log.info(`Verifying transfer: ${transferId}`);

      const response = await axios.get(
        `${this.baseUrl}/transfers/${transferId}`,
        {
          headers: {
            Authorization: `Bearer ${this.secretKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.status !== 'success') {
        return {
          success: false,
          error: response.data.message || 'Transfer verification failed',
          response: response.data
        };
      }

      const data = response.data.data;
      const isSuccessful = data.status === 'SUCCESSFUL' || data.status === 'successful';

      return {
        success: isSuccessful,
        reference: data.reference,
        transferId: data.id?.toString(),
        status: data.status,
        error: isSuccessful ? undefined : data.complete_message || 'Transfer not successful',
        response: response.data
      };
    } catch (error: any) {
      log.error('Transfer verification error', { error: error.response?.data || error.message });
      return {
        success: false,
        error: error.response?.data?.message || error.message,
        response: error.response?.data
      };
    }
  }

  /**
   * Get list of supported banks and mobile money providers
   * This can be used to validate account_bank codes
   */
  async getBanks(country: string = 'NG'): Promise<any[]> {
    try {
      const response = await axios.get(
        `${this.baseUrl}/banks/${country}`,
        {
          headers: {
            Authorization: `Bearer ${this.secretKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.status === 'success') {
        return response.data.data;
      }

      return [];
    } catch (error: any) {
      log.error('Get banks error', { error: error.response?.data || error.message });
      return [];
    }
  }
}
