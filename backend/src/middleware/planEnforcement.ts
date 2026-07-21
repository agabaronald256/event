import { Request, Response, NextFunction } from 'express';
import SubscriptionService from '../services/SubscriptionService';
import { User } from '../types/database';
import { getLogger } from '../utils/logger';

const log = getLogger('planEnforcement.ts');

interface AuthRequest extends Request {
  user?: User;
}

export const checkEventCreationLimit = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    const subscriptionService = new SubscriptionService();

    const monthlyCheck = await subscriptionService.checkPlanLimit(
      userId,
      'maxEventsPerMonth'
    );

    if (!monthlyCheck.allowed) {
      return res.status(403).json({
        success: false,
        message: monthlyCheck.message,
        limit: monthlyCheck.limit,
        current: monthlyCheck.current,
        upgradeRequired: true
      });
    }

    const ticketQuantity = req.body.ticketTypes?.reduce(
      (sum: number, t: any) => sum + (t.quantity || 0),
      0
    ) || 0;

    if (ticketQuantity > 0) {
      const ticketCheck = await subscriptionService.checkPlanLimit(
        userId,
        'maxTicketsPerEvent',
        ticketQuantity
      );

      if (!ticketCheck.allowed) {
        return res.status(403).json({
          success: false,
          message: ticketCheck.message,
          limit: ticketCheck.limit,
          current: ticketCheck.current,
          upgradeRequired: true
        });
      }
    }

    next();
  } catch (error: any) {
    log.error('Plan enforcement error', { error });
    next(error);
  }
};

export const checkFeatureAccess = (feature: 'customBranding' | 'advancedAnalytics' | 'emailMarketing' | 'apiAccess' | 'whiteLabel' | 'dedicatedSupport') => {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'User not authenticated'
        });
      }

      const subscriptionService = new SubscriptionService();

      const check = await subscriptionService.checkPlanLimit(
        userId,
        feature
      );

      if (!check.allowed) {
        return res.status(403).json({
          success: false,
          message: check.message || `This feature requires a higher plan`,
          feature,
          upgradeRequired: true
        });
      }

      next();
    } catch (error: any) {
      log.error('Feature access check error', { error });
      next(error);
    }
  };
};
