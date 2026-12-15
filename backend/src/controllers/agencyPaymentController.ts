import { randomUUID } from 'crypto';
import { Request, Response } from 'express';
import { db } from '../utils/db';
import { User, Subscription } from '../types/database';
import { getLogger } from '../utils/logger';
import { getFrontendUrl } from '../utils/frontendUrl';
import { getPaymentAdapter } from '../payments';
import { PLAN_LIMITS } from '../services/SubscriptionService';

const log = getLogger('agencyPaymentController.ts');

interface AuthRequest extends Request {
  user?: User;
}

const planNames: Record<keyof typeof PLAN_LIMITS, string> = {
  starter: 'Starter',
  professional: 'Professional',
  enterprise: 'Enterprise'
};

const planMap: Record<keyof typeof PLAN_LIMITS, string> = {
  starter: 'basic',
  professional: 'premium',
  enterprise: 'enterprise'
};

export const getSubscriptionPlans = async (_req: Request, res: Response) => {
  const plans = Object.fromEntries(
    Object.entries(PLAN_LIMITS).map(([id, config]) => [id, {
      id,
      name: planNames[id as keyof typeof PLAN_LIMITS],
      price: config.monthlyFee,
      monthlyFee: config.monthlyFee,
      yearlyFee: config.monthlyFee * 10,
      duration: 30,
      commissionRate: config.commissionRate,
      maxTicketsPerEvent: Number.isFinite(config.maxTicketsPerEvent) ? config.maxTicketsPerEvent : null,
      maxEventsPerMonth: Number.isFinite(config.maxEventsPerMonth) ? config.maxEventsPerMonth : null,
      featureList: [
        `${Number.isFinite(config.maxTicketsPerEvent) ? config.maxTicketsPerEvent.toLocaleString() : 'Unlimited'} tickets per event`,
        ...(config.customBranding ? ['Custom branding'] : []),
        ...(config.advancedAnalytics ? ['Advanced analytics'] : []),
        ...(config.emailMarketing ? ['Email marketing tools'] : []),
        ...(config.apiAccess ? ['API access'] : []),
        ...(config.whiteLabel ? ['White-label solution'] : []),
        ...(config.dedicatedSupport ? ['Dedicated support'] : [])
      ],
      features: {
        customBranding: config.customBranding,
        advancedAnalytics: config.advancedAnalytics,
        emailMarketing: config.emailMarketing,
        apiAccess: config.apiAccess,
        whiteLabel: config.whiteLabel,
        dedicatedSupport: config.dedicatedSupport
      }
    }])
  );

  return res.json({ success: true, plans });
};

export const initiateAgencyPayment = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id;
  const { plan, billingCycle = 'monthly' } = req.body;

  if (!userId || req.user?.role !== 'agency') {
    return res.status(403).json({ success: false, message: 'An organizer account is required.' });
  }
  if (!['professional', 'enterprise'].includes(plan)) {
    return res.status(400).json({ success: false, message: 'Choose a paid plan to continue to checkout.' });
  }
  if (!['monthly', 'yearly'].includes(billingCycle)) {
    return res.status(400).json({ success: false, message: 'Billing cycle must be monthly or yearly.' });
  }

  try {
    const user = await db.findById<User>('users', userId);
    if (!user?.agency_details) {
      return res.status(404).json({ success: false, message: 'Organizer account details were not found.' });
    }

    const subscriptions = await db.find<Subscription>('subscriptions', {
      user_id: userId,
      status: ['trial', 'active']
    }, { sort: { column: 'created_at', ascending: false }, range: [0, 0] });
    const subscription = subscriptions[0];
    if (!subscription) {
      return res.status(409).json({ success: false, message: 'Your free Starter subscription is missing. Contact support to restore it.' });
    }

    const chosenPlan = plan as 'professional' | 'enterprise';
    const planConfig = PLAN_LIMITS[chosenPlan];
    const amount = billingCycle === 'yearly' ? planConfig.monthlyFee * 10 : planConfig.monthlyFee;
    const reference = `SUB-${randomUUID()}`;
    const metadata = {
      ...(subscription.metadata || {}),
      pendingCheckout: { reference, plan: chosenPlan, billingCycle, amount, currency: 'UGX', createdAt: new Date().toISOString() }
    };

    await db.update('subscriptions', subscription.id, { metadata });

    try {
      const checkout = await getPaymentAdapter().initiate({
        reference,
        amount,
        currency: 'UGX',
        redirectUrl: getFrontendUrl('/agency/payment-callback'),
        customer: {
          email: user.email,
          name: `${user.first_name} ${user.last_name}`.trim(),
          phonenumber: user.phone || ''
        },
        meta: { purpose: 'agency_subscription', userId, subscriptionId: subscription.id, plan: chosenPlan, billingCycle },
        title: 'Evince Events Organizer Plan',
        description: `${planNames[chosenPlan]} ${billingCycle} subscription`
      });

      return res.json({ success: true, paymentUrl: checkout.paymentUrl, reference: checkout.reference });
    } catch (error) {
      const latest = await db.findById<Subscription>('subscriptions', subscription.id);
      if ((latest?.metadata as any)?.pendingCheckout?.reference === reference) {
        const { pendingCheckout: _pendingCheckout, ...remainingMetadata } = latest?.metadata || {};
        await db.update('subscriptions', subscription.id, { metadata: remainingMetadata });
      }
      throw error;
    }
  } catch (error: any) {
    log.error('Initiate organizer subscription payment failed', { userId, plan, billingCycle, error: error.message });
    return res.status(502).json({ success: false, message: 'Could not start secure checkout. Please try again.' });
  }
};

export const handlePaymentCallback = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id;
  const { reference, status, transaction_id: transactionId } = req.body;

  if (!userId || req.user?.role !== 'agency') {
    return res.status(403).json({ success: false, message: 'An organizer account is required.' });
  }
  if (!reference || status !== 'successful' || !transactionId) {
    if (reference) {
      try {
        const current = await db.find<Subscription>('subscriptions', {
          user_id: userId,
          status: ['trial', 'active']
        }, { sort: { column: 'created_at', ascending: false }, range: [0, 0] });
        const pending = (current[0]?.metadata as any)?.pendingCheckout;
        if (current[0] && pending?.reference === reference) {
          const { pendingCheckout: _pendingCheckout, ...remainingMetadata } = current[0].metadata || {};
          await db.update('subscriptions', current[0].id, { metadata: remainingMetadata });
        }
      } catch (error: any) {
        log.warn('Could not clear cancelled subscription checkout', { userId, reference, error: error.message });
      }
    }
    return res.status(400).json({ success: false, message: 'Payment was not completed.' });
  }

  try {
    const subscriptions = await db.find<Subscription>('subscriptions', {
      user_id: userId,
      status: ['trial', 'active']
    }, { sort: { column: 'created_at', ascending: false }, range: [0, 0] });
    const subscription = subscriptions[0];
    const pending = (subscription?.metadata as any)?.pendingCheckout;

    if (subscription && (subscription.metadata as any)?.lastPaymentReference === reference) {
      return res.json({ success: true, message: 'Payment already verified and the plan is active.' });
    }
    if (!subscription || !pending || pending.reference !== reference) {
      return res.status(400).json({ success: false, message: 'This checkout has expired or does not belong to your account.' });
    }

    const verified = await getPaymentAdapter().verify(String(transactionId));
    if (verified.status !== 'successful'
      || verified.reference !== reference
      || Math.round(verified.amount) !== Math.round(pending.amount)
      || verified.currency?.toUpperCase() !== pending.currency) {
      return res.status(400).json({ success: false, message: 'Payment verification failed. Your plan was not changed.' });
    }

    const now = new Date();
    const periodEnd = new Date(now);
    if (pending.billingCycle === 'yearly') periodEnd.setFullYear(periodEnd.getFullYear() + 1);
    else periodEnd.setMonth(periodEnd.getMonth() + 1);

    const { pendingCheckout: _pendingCheckout, ...remainingMetadata } = subscription.metadata || {};
    const user = await db.findById<User>('users', userId);
    if (!user?.agency_details) {
      return res.status(404).json({ success: false, message: 'Organizer account details were not found.' });
    }
    const updatedAgencyDetails = {
      ...user.agency_details,
      isApproved: true,
      paymentStatus: 'completed',
      paymentId: verified.providerPaymentId,
      subscriptionPlan: planMap[pending.plan as keyof typeof PLAN_LIMITS],
      subscriptionExpiry: periodEnd.toISOString()
    };

    await db.transaction(async client => {
      const updateSubscription = await client.query(
        `UPDATE subscriptions
         SET plan = $3::plan_type, status = 'active', billing_cycle = $4::billing_cycle,
             amount = $5, currency = $6, start_date = $7, current_period_start = $7,
             current_period_end = $8, trial_start = NULL, trial_end = NULL,
             cancel_at_period_end = false, cancelled_at = NULL, metadata = $9::jsonb,
             updated_at = NOW()
         WHERE id = $1 AND user_id = $2 AND metadata->'pendingCheckout'->>'reference' = $10
         RETURNING id`,
        [subscription.id, userId, pending.plan, pending.billingCycle, pending.amount, pending.currency,
          now.toISOString(), periodEnd.toISOString(), JSON.stringify({
            ...remainingMetadata,
            lastPaymentReference: reference,
            lastPaymentId: verified.providerPaymentId
          }), reference]
      );

      if (!updateSubscription.rowCount) throw new Error('Checkout is no longer pending');
      await client.query('UPDATE users SET agency_details = $2::jsonb, updated_at = NOW() WHERE id = $1', [
        userId,
        JSON.stringify(updatedAgencyDetails)
      ]);
    });

    return res.json({ success: true, message: 'Payment verified and your plan is active.' });
  } catch (error: any) {
    log.error('Verify organizer subscription payment failed', { userId, reference, error: error.message });
    return res.status(502).json({ success: false, message: 'We could not verify the payment. Your plan has not been changed.' });
  }
};

export const getAgencySubscription = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const user = await db.findById<User>('users', userId || '');

    if (!user || user.role !== 'agency' || !user.agency_details) {
      return res.status(403).json({ success: false, message: 'Access denied. Organizer account required.' });
    }

    const subscriptions = await db.find<Subscription>('subscriptions', {
      user_id: user.id,
      status: ['trial', 'active', 'past_due', 'cancelled', 'expired']
    }, { sort: { column: 'created_at', ascending: false }, range: [0, 0] });

    return res.json({ success: true, subscription: subscriptions[0] || null });
  } catch (error: any) {
    log.error('Get organizer subscription failed', { error: error.message });
    return res.status(500).json({ success: false, message: 'Failed to fetch subscription details.' });
  }
};
