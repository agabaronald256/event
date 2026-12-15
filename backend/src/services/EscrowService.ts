import { db } from '../utils/db';
import { User, Event, EscrowTransaction, Payout, Order } from '../models';
import axios from 'axios';
import { EmailService } from './EmailService';
import { getLogger } from '../utils/logger';

const log = getLogger('EscrowService.ts');

interface PayoutResult {
  success: boolean;
  reference?: string;
  response?: any;
  error?: string;
}

interface OrganizerEarnings {
  totalGrossSales: number;
  totalCommission: number;
  pendingInEscrow: number;
  availableForPayout: number;
  totalPaidOut: number;
  netEarnings: number;
}

class EscrowService {
  async createEscrowTransaction(order: Order, event: Event): Promise<EscrowTransaction> {
    const previous = await db.findOne<EscrowTransaction>('escrow_transactions', { order_id: order.id });
    if (previous) return previous;
    const organizer = await db.findById<User>('users', event.organizer_id);
    if (!organizer) {
      throw new Error('Organizer not found');
    }

    const commissionRate = this.getCommissionRate(organizer);

    const grossAmount = order.total;
    const platformCommission = Math.round(grossAmount * commissionRate);
    const paymentProcessingFee = order.fees;
    const netAmount = grossAmount - platformCommission - paymentProcessingFee;

    let escrow: EscrowTransaction | null;
    try {
      escrow = await db.create<EscrowTransaction>('escrow_transactions', {
      order_id: order.id,
      event_id: event.id,
      organizer_id: event.organizer_id,
      gross_amount: grossAmount,
      platform_commission: platformCommission,
      platform_commission_rate: commissionRate,
      payment_processing_fee: paymentProcessingFee,
      net_amount: netAmount,
      currency: order.currency || 'UGX',
      status: 'held',
      held_at: new Date().toISOString(),
      released_at: null,
      paid_out_at: null,
      payout_reference: null,
      event_date: event.date
      });
    } catch (error: any) {
      if (error.code === '23505') {
        const concurrent = await db.findOne<EscrowTransaction>('escrow_transactions', { order_id: order.id });
        if (concurrent) return concurrent;
      }
      throw error;
    }

    if (!escrow) {
      throw new Error('Failed to create escrow transaction');
    }

    return escrow;
  }

  private getCommissionRate(organizer: User): number {
    if (!organizer.agency_details) {
      return 0.035;
    }

    const plan = organizer.agency_details.subscriptionPlan;

    switch (plan) {
      case 'basic':
        return 0.035;
      case 'premium':
        return 0.029;
      case 'enterprise':
        return 0.025;
      default:
        return 0.035;
    }
  }

  async releaseEscrowForEvent(eventId: string): Promise<void> {
    const escrowTransactions = await db.find<EscrowTransaction>('escrow_transactions', {
      event_id: eventId,
      status: 'held'
    });

    if (escrowTransactions.length === 0) {
      return;
    }

    await db.updateMany(
      'escrow_transactions',
      { event_id: eventId, status: 'held' },
      { status: 'released', released_at: new Date().toISOString() }
    );

    await this.createPayoutForEvent(eventId);
  }

  async createPayoutForEvent(eventId: string, requestingUserId?: string): Promise<Payout> {
    const event = await db.findById<Event>('events', eventId);
    if (!event) {
      throw new Error('Event not found');
    }

    if (requestingUserId && event.organizer_id !== requestingUserId) {
      throw new Error('Not authorized to request payout for this event');
    }

    const escrowTransactions = await db.find<EscrowTransaction>('escrow_transactions', {
      event_id: eventId,
      status: 'released'
    });

    if (escrowTransactions.length === 0) {
      throw new Error('No released funds available for payout');
    }

    const grossAmount = escrowTransactions.reduce((sum, t) => sum + t.gross_amount, 0);
    const totalCommission = escrowTransactions.reduce((sum, t) => sum + t.platform_commission, 0);
    const totalProcessingFees = escrowTransactions.reduce((sum, t) => sum + t.payment_processing_fee, 0);
    const netAmount = escrowTransactions.reduce((sum, t) => sum + t.net_amount, 0);

    const organizer = await db.findById<User>('users', event.organizer_id);
    if (!organizer || !organizer.agency_details) {
      throw new Error('Organizer payment details not found');
    }

    const payout = await db.create<Payout>('payouts', {
      organizer_id: event.organizer_id,
      event_id: eventId,
      escrow_transaction_ids: escrowTransactions.map(t => t.id),
      gross_amount: grossAmount,
      total_commission: totalCommission,
      total_processing_fees: totalProcessingFees,
      net_amount: netAmount,
      currency: escrowTransactions[0].currency,
      payment_method: 'mobile_money',
      payment_details: {
        phoneNumber: organizer.phone,
        provider: 'MTN'
      },
      status: 'pending',
      payout_reference: null,
      gateway_response: null,
      attempts: 0,
      last_attempt_at: null,
      completed_at: null,
      failure_reason: null
    });

    if (!payout) {
      throw new Error('Failed to create payout');
    }

    this.processPayoutAsync(payout.id);

    return payout;
  }

  private async processPayoutAsync(payoutId: string): Promise<void> {
    try {
      const payout = await db.findById<Payout>('payouts', payoutId);
      if (!payout) return;

      payout.attempts += 1;

      await db.update('payouts', payoutId, {
        status: 'processing',
        attempts: payout.attempts,
        last_attempt_at: new Date().toISOString()
      });

      const result = await this.executePayoutTransfer(payout);

      if (result.success) {
        await db.update('payouts', payoutId, {
          status: 'completed',
          completed_at: new Date().toISOString(),
          payout_reference: result.reference,
          gateway_response: result.response
        });

        await db.updateMany(
          'escrow_transactions',
          { id: payout.escrow_transaction_ids },
          {
            status: 'paid_out',
            paid_out_at: new Date().toISOString(),
            payout_reference: result.reference
          }
        );

        await this.sendPayoutConfirmationEmail(payout);
      } else {
        if (payout.attempts >= 3) {
          await db.update('payouts', payoutId, {
            status: 'failed',
            failure_reason: result.error
          });

          await this.notifyAdminPayoutFailed(payout);
        } else {
          await db.update('payouts', payoutId, { status: 'pending' });
        }
      }
    } catch (error: any) {
      log.error('Payout processing error', { error });
    }
  }

  private async executePayoutTransfer(payout: Payout): Promise<PayoutResult> {
    try {
      const response = await axios.post(
        'https://api.flutterwave.com/v3/transfers',
        {
          account_bank: payout.payment_details?.provider,
          account_number: payout.payment_details?.phoneNumber,
          amount: payout.net_amount,
          currency: payout.currency,
          narration: `Payout for event ${payout.event_id}`,
          reference: `PAYOUT-${Date.now()}-${payout.id}`,
          callback_url: `${process.env.API_URL}/webhooks/payout`,
          debit_currency: payout.currency
        },
        {
          headers: {
            Authorization: `Bearer ${process.env.FLUTTERWAVE_SECRET_KEY}`
          }
        }
      );

      return {
        success: response.data.status === 'success',
        reference: response.data.data.reference,
        response: response.data
      };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  private async sendPayoutConfirmationEmail(payout: Payout): Promise<void> {
    try {
      const organizer = await db.findById<User>('users', payout.organizer_id);
      if (!organizer) {
        log.error('Organizer not found for payout confirmation email');
        return;
      }

      const emailService = new EmailService();
      await emailService.sendEmail({
        to: organizer.email,
        subject: 'Payout Processed Successfully',
        template: 'payout-confirmation',
        data: {
          firstName: organizer.first_name || 'Organizer',
          amount: payout.net_amount,
          currency: payout.currency,
          reference: payout.payout_reference || 'N/A',
          paymentMethod: this.formatPaymentMethod(payout.payment_method),
          grossSales: payout.gross_amount,
          commission: payout.total_commission,
          processingFees: payout.total_processing_fees,
          dashboardUrl: `${process.env.FRONTEND_URL || 'https://evinceevents.com'}/dashboard`
        }
      });

      log.info(`Payout confirmation email sent to ${organizer.email}`);
    } catch (error: any) {
      log.error('Failed to send payout confirmation email', { error: error.message });
    }
  }

  private formatPaymentMethod(method: string): string {
    const methodMap: Record<string, string> = {
      'mobile_money': 'Mobile Money',
      'bank_transfer': 'Bank Transfer',
      'check': 'Check'
    };
    return methodMap[method] || method;
  }

  private async notifyAdminPayoutFailed(payout: Payout): Promise<void> {
    try {
      const adminEmail = process.env.ADMIN_EMAIL || 'admin@evinceevents.com';

      const emailService = new EmailService();
      await emailService.sendEmail({
        to: adminEmail,
        subject: `Payout Failed - ${payout.id}`,
        template: 'admin-payout-failed',
        data: {
          payoutId: payout.id,
          organizerId: payout.organizer_id,
          amount: payout.net_amount,
          currency: payout.currency,
          attempts: payout.attempts,
          error: payout.failure_reason || 'Unknown error',
          adminDashboardUrl: `${process.env.FRONTEND_URL || 'https://evinceevents.com'}/admin/payouts`
        }
      });

      log.info(`Admin notification sent for failed payout ${payout.id}`);
    } catch (error: any) {
      log.error('Failed to send admin notification for failed payout', { error: error.message });
      log.error(`CRITICAL: Payout failed - ID: ${payout.id}`);
      log.error(`Organizer: ${payout.organizer_id}`);
      log.error(`Amount: ${payout.net_amount} ${payout.currency}`);
      log.error(`Attempts: ${payout.attempts}`);
      log.error(`Error: ${payout.failure_reason}`);
    }
  }

  async getOrganizerEarnings(organizerId: string): Promise<OrganizerEarnings> {
    const allTransactions = await db.find<EscrowTransaction>('escrow_transactions', {
      organizer_id: organizerId
    });

    const held = allTransactions
      .filter(t => t.status === 'held')
      .reduce((sum, t) => sum + t.net_amount, 0);

    const released = allTransactions
      .filter(t => t.status === 'released')
      .reduce((sum, t) => sum + t.net_amount, 0);

    const paidOut = allTransactions
      .filter(t => t.status === 'paid_out')
      .reduce((sum, t) => sum + t.net_amount, 0);

    const totalGross = allTransactions.reduce((sum, t) => sum + t.gross_amount, 0);
    const totalCommission = allTransactions.reduce((sum, t) => sum + t.platform_commission, 0);

    return {
      totalGrossSales: totalGross,
      totalCommission,
      pendingInEscrow: held,
      availableForPayout: released,
      totalPaidOut: paidOut,
      netEarnings: paidOut + released + held
    };
  }
}

export default EscrowService;
