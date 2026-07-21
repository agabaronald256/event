import express from 'express';
import {
  createSubscription,
  getCurrentSubscription,
  upgradePlan,
  downgradePlan,
  cancelSubscription,
  checkPlanLimit,
  getPlans
} from '../controllers/subscriptionController';
import { protect } from '../middleware/auth';

const router = express.Router();

// Public routes
router.get('/plans', getPlans);

// Protected routes - require authentication
router.post('/create', protect, createSubscription);
router.get('/current', protect, getCurrentSubscription);
router.post('/upgrade', protect, upgradePlan);
router.post('/downgrade', protect, downgradePlan);
router.post('/cancel', protect, cancelSubscription);
router.get('/check-limit/:limitType', protect, checkPlanLimit);

export default router;
