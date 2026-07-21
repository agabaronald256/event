import { Request, Response } from 'express';
import { User } from '../types/database';
import SubscriptionService from '../services/SubscriptionService';
import { getLogger } from '../utils/logger';

const log = getLogger('subscriptionController.ts');

interface AuthRequest extends Request {
  user?: User;
}

const subscriptionService = new SubscriptionService();

export const createSubscription = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const { plan, billingCycle, paymentMethod } = req.body;

    if (!['starter', 'professional', 'enterprise'].includes(plan)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid plan. Must be starter, professional, or enterprise' 
      });
    }

    if (!['monthly', 'yearly'].includes(billingCycle)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid billing cycle. Must be monthly or yearly' 
      });
    }

    const subscription = await subscriptionService.createSubscription(
      userId,
      plan,
      billingCycle,
      paymentMethod
    );

    res.json({
      success: true,
      message: 'Subscription created successfully',
      subscription
    });
  } catch (error: any) {
    log.error('Create subscription error', { error });
    res.status(500).json({ 
      success: false, 
      message: error.message || 'Failed to create subscription' 
    });
  }
};

export const getCurrentSubscription = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const subscription = await subscriptionService.getCurrentSubscription(userId);

    if (!subscription) {
      return res.json({
        success: true,
        subscription: null,
        message: 'No active subscription found'
      });
    }

    res.json({
      success: true,
      subscription
    });
  } catch (error: any) {
    log.error('Get current subscription error', { error });
    res.status(500).json({ 
      success: false, 
      message: error.message || 'Failed to get subscription' 
    });
  }
};

export const upgradePlan = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const { newPlan, billingCycle } = req.body;

    if (!['professional', 'enterprise'].includes(newPlan)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid plan. Can only upgrade to professional or enterprise' 
      });
    }

    if (!['monthly', 'yearly'].includes(billingCycle)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid billing cycle. Must be monthly or yearly' 
      });
    }

    const subscription = await subscriptionService.upgradePlan(
      userId,
      newPlan,
      billingCycle
    );

    res.json({
      success: true,
      message: 'Plan upgraded successfully',
      subscription
    });
  } catch (error: any) {
    log.error('Upgrade plan error', { error });
    res.status(error.message.includes('No active subscription') ? 404 : 500).json({ 
      success: false, 
      message: error.message || 'Failed to upgrade plan' 
    });
  }
};

export const downgradePlan = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const { newPlan } = req.body;

    if (!['starter', 'professional'].includes(newPlan)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid plan. Can only downgrade to starter or professional' 
      });
    }

    const subscription = await subscriptionService.downgradePlan(userId, newPlan);

    res.json({
      success: true,
      message: 'Plan downgrade scheduled for end of billing period',
      subscription
    });
  } catch (error: any) {
    log.error('Downgrade plan error', { error });
    res.status(error.message.includes('No active subscription') ? 404 : 500).json({ 
      success: false, 
      message: error.message || 'Failed to downgrade plan' 
    });
  }
};

export const cancelSubscription = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const subscription = await subscriptionService.cancelSubscription(userId);

    res.json({
      success: true,
      message: 'Subscription cancelled. Access will continue until end of billing period.',
      subscription
    });
  } catch (error: any) {
    log.error('Cancel subscription error', { error });
    res.status(error.message.includes('No active subscription') ? 404 : 500).json({ 
      success: false, 
      message: error.message || 'Failed to cancel subscription' 
    });
  }
};

export const checkPlanLimit = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const { limitType } = req.params;
    const { value } = req.query;

    const result = await subscriptionService.checkPlanLimit(
      userId,
      limitType as any,
      value ? parseInt(value as string) : undefined
    );

    res.json({
      success: true,
      ...result
    });
  } catch (error: any) {
    log.error('Check plan limit error', { error });
    res.status(500).json({ 
      success: false, 
      message: error.message || 'Failed to check plan limit' 
    });
  }
};

export const getPlans = async (req: Request, res: Response) => {
  try {
    const plans = subscriptionService.getPlanLimits();

    res.json({
      success: true,
      plans
    });
  } catch (error: any) {
    log.error('Get plans error', { error });
    res.status(500).json({ 
      success: false, 
      message: error.message || 'Failed to get plans' 
    });
  }
};
