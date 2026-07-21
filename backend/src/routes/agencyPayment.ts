import express from 'express';
import { 
  getSubscriptionPlans,
  initiateAgencyPayment,
  handlePaymentCallback,
  getAgencySubscription
} from '../controllers/agencyPaymentController';
import { protect, authorize } from '../middleware/auth';

const router = express.Router();

// Public route to get subscription plans
router.get('/plans', getSubscriptionPlans as any);

// Protected routes for agencies
router.use(protect);

// Agency subscription management
router.get('/subscription', authorize('agency'), getAgencySubscription as any);
router.post('/initiate', authorize('agency'), initiateAgencyPayment as any);
router.post('/callback', handlePaymentCallback as any);

export default router;