import { Request, Response, NextFunction } from 'express';
import SubscriptionService from '../services/SubscriptionService';
import { User } from '../types/database';
import { getLogger } from '../utils/logger';
import fs from 'fs/promises';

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

    next();
  } catch (error: any) {
    log.error('Plan enforcement error', { error });
    next(error);
  }
};

const removeTemporaryUploads = async (req: AuthRequest) => {
  const files = req.files;
  const uploadedFiles = Array.isArray(files)
    ? files
    : files && typeof files === 'object'
      ? Object.values(files).flat()
      : [];

  await Promise.all(uploadedFiles.map(file =>
    file.path ? fs.unlink(file.path).catch(() => undefined) : Promise.resolve()
  ));
};

export const checkEventTicketLimit = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      await removeTemporaryUploads(req);
      return res.status(401).json({ success: false, message: 'User not authenticated' });
    }

    let ticketTypes = req.body?.ticketTypes;
    if (typeof ticketTypes === 'string') {
      try {
        ticketTypes = JSON.parse(ticketTypes);
      } catch {
        await removeTemporaryUploads(req);
        return res.status(400).json({ success: false, message: 'Ticket types must be valid JSON' });
      }
    }
    if (!Array.isArray(ticketTypes)) {
      await removeTemporaryUploads(req);
      return res.status(400).json({ success: false, message: 'At least one ticket type is required' });
    }

    const ticketQuantity = ticketTypes.reduce((sum: number, ticket: any) => {
      const quantity = Number(ticket?.quantity);
      return sum + (Number.isFinite(quantity) && quantity > 0 ? quantity : 0);
    }, 0);

    const subscriptionService = new SubscriptionService();
    const ticketCheck = await subscriptionService.checkPlanLimit(
      userId,
      'maxTicketsPerEvent',
      ticketQuantity
    );

    if (!ticketCheck.allowed) {
      await removeTemporaryUploads(req);
      return res.status(403).json({
        success: false,
        message: ticketCheck.message,
        limit: ticketCheck.limit,
        current: ticketCheck.current,
        upgradeRequired: true
      });
    }

    next();
  } catch (error: any) {
    await removeTemporaryUploads(req);
    log.error('Event ticket limit enforcement error', { error });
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
