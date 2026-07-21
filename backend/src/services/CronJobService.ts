import * as cron from 'node-cron';
import { db } from '../utils/db';
import { Event, Subscription, Payout } from '../models';
import EscrowService from './EscrowService';
import SubscriptionService from './SubscriptionService';
import { CommissionReportingService } from './CommissionReportingService';
import { getLogger } from '../utils/logger';

const log = getLogger('CronJobService.ts');

export class CronJobService {
  private escrowService: EscrowService;
  private subscriptionService: SubscriptionService;
  private commissionReportingService: CommissionReportingService;
  private jobs: Map<string, cron.ScheduledTask>;

  constructor() {
    this.escrowService = new EscrowService();
    this.subscriptionService = new SubscriptionService();
    this.commissionReportingService = new CommissionReportingService();
    this.jobs = new Map();
  }

  public startAll(): void {
    log.info('Starting all cron jobs...');

    this.startEscrowReleaseJob();
    this.startPayoutProcessingJob();
    this.startSubscriptionReminderJob();
    this.startSubscriptionExpiryJob();
    this.startCommissionReportJob();

    log.info('All cron jobs started successfully');
  }

  public stopAll(): void {
    log.info('Stopping all cron jobs...');

    this.jobs.forEach((job, name) => {
      job.stop();
      log.info(`Stopped job: ${name}`);
    });

    this.jobs.clear();
    log.info('All cron jobs stopped');
  }

  private startEscrowReleaseJob(): void {
    const job = cron.schedule('0 */6 * * *', async () => {
      log.info('[CRON] Running escrow release job...');

      try {
        const now = new Date();
        const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        const fortyEightHoursAgo = new Date(now.getTime() - 48 * 60 * 60 * 1000);

        const eventsToRelease = await db.find<Event>('events', {
          date: { $gte: fortyEightHoursAgo, $lte: twentyFourHoursAgo },
          status: { $ne: 'cancelled' }
        });

        log.info(`[CRON] Found ${eventsToRelease.length} events ready for escrow release`);

        for (const event of eventsToRelease) {
          try {
            await this.escrowService.releaseEscrowForEvent(event.id);
            log.info(`[CRON] Released escrow for event: ${event.id}`);
          } catch (error: any) {
            log.error(`[CRON] Failed to release escrow for event ${event.id}`, { error: error.message });
          }
        }

        log.info('[CRON] Escrow release job completed');
      } catch (error: any) {
        log.error('[CRON] Escrow release job failed', { error: error.message });
      }
    });

    this.jobs.set('escrowRelease', job);
    log.info('Escrow release job scheduled (every 6 hours)');
  }

  private startPayoutProcessingJob(): void {
    const job = cron.schedule('0 */6 * * *', async () => {
      log.info('[CRON] Running payout processing job...');

      try {
        const pendingPayouts = await db.find<Payout>('payouts', {
          status: 'pending',
          attempts: { $lt: 3 }
        });

        log.info(`[CRON] Found ${pendingPayouts.length} pending payouts to process`);

        for (const payout of pendingPayouts) {
          try {
            await (this.escrowService as any).processPayoutAsync(payout.id);
            log.info(`[CRON] Processed payout: ${payout.id}`);
          } catch (error: any) {
            log.error(`[CRON] Failed to process payout ${payout.id}`, { error: error.message });
          }
        }

        log.info('[CRON] Payout processing job completed');
      } catch (error: any) {
        log.error('[CRON] Payout processing job failed', { error: error.message });
      }
    });

    this.jobs.set('payoutProcessing', job);
    log.info('Payout processing job scheduled (every 6 hours)');
  }

  private startSubscriptionReminderJob(): void {
    const job = cron.schedule('0 9 * * *', async () => {
      log.info('[CRON] Running subscription reminder job...');

      try {
        const now = new Date();
        const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
        const eightDaysFromNow = new Date(now.getTime() + 8 * 24 * 60 * 60 * 1000);

        const expiringSubscriptions = await db.find<Subscription>('subscriptions', {
          status: 'active',
          current_period_end: { $gte: sevenDaysFromNow, $lt: eightDaysFromNow }
        });

        log.info(`[CRON] Found ${expiringSubscriptions.length} subscriptions expiring in 7 days`);

        for (const subscription of expiringSubscriptions) {
          try {
            await this.subscriptionService.sendPaymentReminder(subscription.id);
            log.info(`[CRON] Sent payment reminder for subscription: ${subscription.id}`);
          } catch (error: any) {
            log.error(`[CRON] Failed to send reminder for subscription ${subscription.id}`, { error: error.message });
          }
        }

        log.info('[CRON] Subscription reminder job completed');
      } catch (error: any) {
        log.error('[CRON] Subscription reminder job failed', { error: error.message });
      }
    });

    this.jobs.set('subscriptionReminder', job);
    log.info('Subscription reminder job scheduled (daily at 9:00 AM)');
  }

  private startSubscriptionExpiryJob(): void {
    const job = cron.schedule('0 1 * * *', async () => {
      log.info('[CRON] Running subscription expiry job...');

      try {
        const now = new Date();

        const expiredSubscriptions = await db.find<Subscription>('subscriptions', {
          status: 'active',
          current_period_end: { $lt: now }
        });

        log.info(`[CRON] Found ${expiredSubscriptions.length} expired subscriptions`);

        for (const subscription of expiredSubscriptions) {
          try {
            await this.subscriptionService.handleSubscriptionExpiry(subscription.id);
            log.info(`[CRON] Handled expiry for subscription: ${subscription.id}`);
          } catch (error: any) {
            log.error(`[CRON] Failed to handle expiry for subscription ${subscription.id}`, { error: error.message });
          }
        }

        log.info('[CRON] Subscription expiry job completed');
      } catch (error: any) {
        log.error('[CRON] Subscription expiry job failed', { error: error.message });
      }
    });

    this.jobs.set('subscriptionExpiry', job);
    log.info('Subscription expiry job scheduled (daily at 1:00 AM)');
  }

  private startCommissionReportJob(): void {
    const job = cron.schedule('0 2 * * *', async () => {
      log.info('[CRON] Running commission report generation job...');

      try {
        const now = new Date();
        const yesterday = new Date(now);
        yesterday.setDate(yesterday.getDate() - 1);
        yesterday.setHours(0, 0, 0, 0);

        const endOfYesterday = new Date(yesterday);
        endOfYesterday.setHours(23, 59, 59, 999);

        const report = await this.commissionReportingService.generateCommissionReport(
          yesterday,
          endOfYesterday,
          null as any
        );

        log.info(`[CRON] Generated commission report for ${yesterday.toDateString()}`);
        log.info(`[CRON] Report summary`, {
          totalGrossSales: report.total_gross_sales,
          totalCommission: report.total_commission,
          transactionCount: report.transaction_count,
          organizerCount: report.organizer_count
        });

        log.info('[CRON] Commission report job completed');
      } catch (error: any) {
        log.error('[CRON] Commission report job failed', { error: error.message });
      }
    });

    this.jobs.set('commissionReport', job);
    log.info('Commission report job scheduled (daily at 2:00 AM)');
  }

  public getJobsStatus(): { name: string; running: boolean }[] {
    const status: { name: string; running: boolean }[] = [];

    this.jobs.forEach((job, name) => {
      status.push({
        name,
        running: job.getStatus() === 'scheduled'
      });
    });

    return status;
  }

  public async triggerJob(jobName: string): Promise<void> {
    log.info(`[MANUAL] Triggering job: ${jobName}`);

    switch (jobName) {
      case 'escrowRelease':
        await this.runEscrowReleaseManually();
        break;
      case 'payoutProcessing':
        await this.runPayoutProcessingManually();
        break;
      case 'subscriptionReminder':
        await this.runSubscriptionReminderManually();
        break;
      case 'subscriptionExpiry':
        await this.runSubscriptionExpiryManually();
        break;
      case 'commissionReport':
        await this.runCommissionReportManually();
        break;
      default:
        throw new Error(`Unknown job: ${jobName}`);
    }
  }

  private async runEscrowReleaseManually(): Promise<void> {
    const now = new Date();
    const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const fortyEightHoursAgo = new Date(now.getTime() - 48 * 60 * 60 * 1000);

    const eventsToRelease = await db.find<Event>('events', {
      date: { $gte: fortyEightHoursAgo, $lte: twentyFourHoursAgo },
      status: { $ne: 'cancelled' }
    });

    for (const event of eventsToRelease) {
      await this.escrowService.releaseEscrowForEvent(event.id);
    }
  }

  private async runPayoutProcessingManually(): Promise<void> {
    const pendingPayouts = await db.find<Payout>('payouts', {
      status: 'pending',
      attempts: { $lt: 3 }
    });

    for (const payout of pendingPayouts) {
      await (this.escrowService as any).processPayoutAsync(payout.id);
    }
  }

  private async runSubscriptionReminderManually(): Promise<void> {
    const now = new Date();
    const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const eightDaysFromNow = new Date(now.getTime() + 8 * 24 * 60 * 60 * 1000);

    const expiringSubscriptions = await db.find<Subscription>('subscriptions', {
      status: 'active',
      current_period_end: { $gte: sevenDaysFromNow, $lt: eightDaysFromNow }
    });

    for (const subscription of expiringSubscriptions) {
      await this.subscriptionService.sendPaymentReminder(subscription.id);
    }
  }

  private async runSubscriptionExpiryManually(): Promise<void> {
    const now = new Date();

    const expiredSubscriptions = await db.find<Subscription>('subscriptions', {
      status: 'active',
      current_period_end: { $lt: now }
    });

    for (const subscription of expiredSubscriptions) {
      await this.subscriptionService.handleSubscriptionExpiry(subscription.id);
    }
  }

  private async runCommissionReportManually(): Promise<void> {
    const now = new Date();
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(0, 0, 0, 0);

    const endOfYesterday = new Date(yesterday);
    endOfYesterday.setHours(23, 59, 59, 999);

    await this.commissionReportingService.generateCommissionReport(
      yesterday,
      endOfYesterday,
      null as any
    );
  }
}

export const cronJobService = new CronJobService();
