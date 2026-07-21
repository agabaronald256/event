import { db } from '../utils/db';
import { User, Subscription } from '../models';
import { EmailService } from './EmailService';

export interface PlanConfig {
  maxTicketsPerEvent: number;
  maxEventsPerMonth: number;
  customBranding: boolean;
  advancedAnalytics: boolean;
  emailMarketing: boolean;
  apiAccess: boolean;
  whiteLabel: boolean;
  dedicatedSupport: boolean;
  commissionRate: number;
  monthlyFee: number;
}

export interface PlanLimits {
  starter: PlanConfig;
  professional: PlanConfig;
  enterprise: PlanConfig;
}

export const PLAN_LIMITS: PlanLimits = {
  starter: {
    maxTicketsPerEvent: 100,
    maxEventsPerMonth: 10,
    customBranding: false,
    advancedAnalytics: false,
    emailMarketing: false,
    apiAccess: false,
    whiteLabel: false,
    dedicatedSupport: false,
    commissionRate: 0.035,
    monthlyFee: 0
  },
  professional: {
    maxTicketsPerEvent: 1000,
    maxEventsPerMonth: 50,
    customBranding: true,
    advancedAnalytics: true,
    emailMarketing: true,
    apiAccess: false,
    whiteLabel: false,
    dedicatedSupport: false,
    commissionRate: 0.029,
    monthlyFee: 49000
  },
  enterprise: {
    maxTicketsPerEvent: Infinity,
    maxEventsPerMonth: Infinity,
    customBranding: true,
    advancedAnalytics: true,
    emailMarketing: true,
    apiAccess: true,
    whiteLabel: true,
    dedicatedSupport: true,
    commissionRate: 0.025,
    monthlyFee: 149000
  }
};

export type LimitType =
  | 'maxTicketsPerEvent'
  | 'maxEventsPerMonth'
  | 'customBranding'
  | 'advancedAnalytics'
  | 'emailMarketing'
  | 'apiAccess'
  | 'whiteLabel'
  | 'dedicatedSupport';

export interface PlanLimitCheckResult {
  allowed: boolean;
  limit?: number;
  current?: number;
  message?: string;
}

class SubscriptionService {
  private planLimits: PlanLimits;
  private emailService: EmailService;

  constructor() {
    this.planLimits = PLAN_LIMITS;
    this.emailService = new EmailService();
  }

  async createSubscription(
    userId: string,
    plan: 'starter' | 'professional' | 'enterprise',
    billingCycle: 'monthly' | 'yearly',
    paymentMethod?: any
  ): Promise<Subscription> {
    const user = await db.findById<User>('users', userId);
    if (!user) {
      throw new Error('User not found');
    }

    const planConfig = this.planLimits[plan];

    const amount = billingCycle === 'yearly'
      ? planConfig.monthlyFee * 10
      : planConfig.monthlyFee;

    const now = new Date();
    const periodEnd = new Date(now);

    if (billingCycle === 'monthly') {
      periodEnd.setMonth(periodEnd.getMonth() + 1);
    } else {
      periodEnd.setFullYear(periodEnd.getFullYear() + 1);
    }

    const subscription = await db.create<Subscription>('subscriptions', {
      user_id: userId,
      plan,
      status: plan === 'starter' ? 'active' : 'trial',
      billing_cycle: billingCycle,
      amount,
      currency: 'UGX',
      start_date: now.toISOString(),
      current_period_start: now.toISOString(),
      current_period_end: periodEnd.toISOString(),
      trial_start: plan !== 'starter' ? now.toISOString() : null,
      trial_end: plan !== 'starter' ? new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString() : null,
      cancel_at_period_end: false,
      cancelled_at: null,
      payment_method: paymentMethod || null,
      stripe_subscription_id: null,
      flutterwave_subscription_id: null,
      metadata: {}
    });

    if (!subscription) {
      throw new Error('Failed to create subscription');
    }

    if (user.agency_details) {
      const planMap = { starter: 'basic', professional: 'premium', enterprise: 'enterprise' } as const;
      await db.update('users', userId, {
        agency_details: {
          ...user.agency_details,
          subscriptionPlan: planMap[plan],
          subscriptionExpiry: periodEnd.toISOString()
        }
      });
    }

    return subscription;
  }

  async checkPlanLimit(
    userId: string,
    limitType: LimitType,
    value?: number
  ): Promise<PlanLimitCheckResult> {
    const user = await db.findById<User>('users', userId);
    if (!user || !user.agency_details) {
      return { allowed: false, message: 'User not found or not an agency' };
    }

    const subscriptions = await db.find<Subscription>('subscriptions', {
      user_id: userId,
      status: ['trial', 'active']
    }, { sort: { column: 'created_at', ascending: false }, range: [0, 0] });

    const subscription = subscriptions[0];

    if (!subscription) {
      return { allowed: false, message: 'No active subscription found' };
    }

    const planConfig = this.planLimits[subscription.plan as keyof PlanLimits];
    const limit = (planConfig as any)[limitType];

    if (typeof limit === 'boolean') {
      return {
        allowed: limit,
        message: limit ? undefined : `This feature requires ${subscription.plan === 'starter' ? 'Professional' : 'Enterprise'} plan`
      };
    }

    if (limitType === 'maxTicketsPerEvent' && value !== undefined) {
      return {
        allowed: value <= limit,
        limit,
        current: value,
        message: value > limit ? `Your ${subscription.plan} plan allows maximum ${limit} tickets per event. Please upgrade to increase this limit.` : undefined
      };
    }

    if (limitType === 'maxEventsPerMonth') {
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);

      const eventsThisMonth = await db.count('events', {
        organizer_id: userId,
        created_at: { $gte: startOfMonth }
      });

      return {
        allowed: eventsThisMonth < limit,
        limit,
        current: eventsThisMonth,
        message: eventsThisMonth >= limit ? `You've reached your monthly limit of ${limit} events. Upgrade to create more events.` : undefined
      };
    }

    return { allowed: true };
  }

  async upgradePlan(
    userId: string,
    newPlan: 'professional' | 'enterprise',
    billingCycle: 'monthly' | 'yearly'
  ): Promise<Subscription> {
    const subscriptions = await db.find<Subscription>('subscriptions', {
      user_id: userId,
      status: ['trial', 'active']
    }, { sort: { column: 'created_at', ascending: false }, range: [0, 0] });

    const currentSubscription = subscriptions[0];

    if (!currentSubscription) {
      throw new Error('No active subscription found');
    }

    const oldPlan = currentSubscription.plan;
    const newPlanConfig = this.planLimits[newPlan];

    const daysRemaining = Math.ceil(
      (new Date(currentSubscription.current_period_end).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );
    const totalDays = currentSubscription.billing_cycle === 'monthly' ? 30 : 365;
    const proratedCredit = (currentSubscription.amount / totalDays) * daysRemaining;

    const newAmount = billingCycle === 'yearly'
      ? newPlanConfig.monthlyFee * 10
      : newPlanConfig.monthlyFee;

    const chargeAmount = Math.max(0, newAmount - proratedCredit);

    if (chargeAmount > 0) {
      // Payment processing logic here
    }

    const metadata = {
      ...(currentSubscription.metadata || {}),
      previousPlan: oldPlan,
      upgradeDate: new Date().toISOString()
    };

    await db.update('subscriptions', currentSubscription.id, {
      plan: newPlan,
      billing_cycle: billingCycle,
      amount: newAmount,
      status: 'active',
      metadata
    });

    const user = await db.findById<User>('users', userId);
    if (user && user.agency_details) {
      const planMap = { professional: 'premium', enterprise: 'enterprise' } as const;
      await db.update('users', userId, {
        agency_details: {
          ...user.agency_details,
          subscriptionPlan: planMap[newPlan]
        }
      });
    }

    await this.sendPlanChangeEmail(userId, oldPlan, newPlan, 'upgrade');

    const updated = await db.findById<Subscription>('subscriptions', currentSubscription.id);
    if (!updated) throw new Error('Failed to update subscription');
    return updated;
  }

  async downgradePlan(
    userId: string,
    newPlan: 'starter' | 'professional'
  ): Promise<Subscription> {
    const subscriptions = await db.find<Subscription>('subscriptions', {
      user_id: userId,
      status: 'active'
    }, { sort: { column: 'created_at', ascending: false }, range: [0, 0] });

    const currentSubscription = subscriptions[0];

    if (!currentSubscription) {
      throw new Error('No active subscription found');
    }

    const oldPlan = currentSubscription.plan;

    const metadata = {
      ...(currentSubscription.metadata || {}),
      previousPlan: oldPlan,
      downgradeDate: currentSubscription.current_period_end
    };

    await db.update('subscriptions', currentSubscription.id, {
      metadata,
      cancel_at_period_end: true,
      cancelled_at: new Date().toISOString()
    });

    const newPeriodEnd = new Date(currentSubscription.current_period_end);
    if (currentSubscription.billing_cycle === 'monthly') {
      newPeriodEnd.setMonth(newPeriodEnd.getMonth() + 1);
    } else {
      newPeriodEnd.setFullYear(newPeriodEnd.getFullYear() + 1);
    }

    const newSubscription = await db.create<Subscription>('subscriptions', {
      user_id: userId,
      plan: newPlan,
      status: 'scheduled',
      billing_cycle: currentSubscription.billing_cycle,
      amount: this.planLimits[newPlan].monthlyFee,
      currency: 'UGX',
      start_date: currentSubscription.current_period_end,
      current_period_start: currentSubscription.current_period_end,
      current_period_end: newPeriodEnd.toISOString(),
      trial_start: null,
      trial_end: null,
      cancel_at_period_end: false,
      cancelled_at: null,
      payment_method: null,
      stripe_subscription_id: null,
      flutterwave_subscription_id: null,
      metadata: {}
    });

    if (!newSubscription) {
      throw new Error('Failed to create scheduled subscription');
    }

    await this.sendPlanChangeEmail(userId, oldPlan, newPlan, 'downgrade');

    return newSubscription;
  }

  async handleSubscriptionExpiry(subscriptionId: string): Promise<void> {
    const subscription = await db.findById<Subscription>('subscriptions', subscriptionId);
    if (!subscription) return;

    await db.update('subscriptions', subscriptionId, { status: 'expired' });

    const user = await db.findById<User>('users', subscription.user_id);
    if (user && user.agency_details) {
      await db.update('users', subscription.user_id, {
        agency_details: {
          ...user.agency_details,
          subscriptionPlan: 'basic'
        }
      });
    }

    await this.sendSubscriptionExpiryEmail(subscription.user_id);
  }

  async sendPaymentReminder(subscriptionId: string): Promise<void> {
    const subscription = await db.findById<Subscription>('subscriptions', subscriptionId,
      '*, user:user_id(*)'
    );
    if (!subscription) return;

    const user = (subscription as any).user as User;
    const daysUntilExpiry = Math.ceil(
      (new Date(subscription.current_period_end).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );

    await this.emailService.sendEmail({
      to: user.email,
      subject: 'Subscription Payment Reminder',
      template: 'payment-reminder',
      data: {
        firstName: user.first_name,
        plan: subscription.plan,
        amount: subscription.amount,
        currency: subscription.currency,
        daysUntilExpiry,
        renewalDate: new Date(subscription.current_period_end).toLocaleDateString()
      }
    });
  }

  private async sendPlanChangeEmail(
    userId: string,
    oldPlan: string,
    newPlan: string,
    changeType: 'upgrade' | 'downgrade'
  ): Promise<void> {
    const user = await db.findById<User>('users', userId);
    if (!user) return;

    await this.emailService.sendEmail({
      to: user.email,
      subject: `Plan ${changeType === 'upgrade' ? 'Upgraded' : 'Downgraded'} Successfully`,
      template: 'plan-change',
      data: {
        firstName: user.first_name,
        oldPlan,
        newPlan,
        changeType
      }
    });
  }

  private async sendSubscriptionExpiryEmail(userId: string): Promise<void> {
    const user = await db.findById<User>('users', userId);
    if (!user) return;

    await this.emailService.sendEmail({
      to: user.email,
      subject: 'Your Subscription Has Expired',
      template: 'subscription-expired',
      data: { firstName: user.first_name }
    });
  }

  getPlanConfig(plan: 'starter' | 'professional' | 'enterprise'): PlanConfig {
    return this.planLimits[plan];
  }

  async getCommissionRate(userId: string): Promise<number> {
    const user = await db.findById<User>('users', userId);
    if (!user || !user.agency_details) {
      return 0.035;
    }

    const subscriptions = await db.find<Subscription>('subscriptions', {
      user_id: userId,
      status: ['trial', 'active']
    }, { sort: { column: 'created_at', ascending: false }, range: [0, 0] });

    const subscription = subscriptions[0];

    if (!subscription) {
      return 0.035;
    }

    return this.planLimits[subscription.plan as keyof PlanLimits].commissionRate;
  }

  async getCurrentSubscription(userId: string): Promise<Subscription | null> {
    const subscriptions = await db.find<Subscription>('subscriptions', {
      user_id: userId,
      status: ['trial', 'active']
    }, { sort: { column: 'created_at', ascending: false }, range: [0, 0] });

    return subscriptions[0] || null;
  }

  async cancelSubscription(userId: string): Promise<Subscription> {
    const subscriptions = await db.find<Subscription>('subscriptions', {
      user_id: userId,
      status: ['trial', 'active']
    }, { sort: { column: 'created_at', ascending: false }, range: [0, 0] });

    const subscription = subscriptions[0];
    if (!subscription) {
      throw new Error('No active subscription found');
    }

    await db.update('subscriptions', subscription.id, {
      cancel_at_period_end: true,
      cancelled_at: new Date().toISOString()
    });

    const updated = await db.findById<Subscription>('subscriptions', subscription.id);
    if (!updated) throw new Error('Failed to cancel subscription');
    return updated;
  }

  getPlanLimits(): PlanLimits {
    return this.planLimits;
  }
}

export default SubscriptionService;
