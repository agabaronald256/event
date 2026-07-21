import express from 'express';
import { 
  getUserAnalytics, 
  getAgencyAnalytics, 
  getAdminAnalytics,
  getAdminFinancialAnalytics,
  generateCommissionReport
} from '../controllers/analyticsController';
import { protect, authorize } from '../middleware/auth';
import { checkFeatureAccess } from '../middleware/planEnforcement';

const router = express.Router();

// Protect all routes
router.use(protect);

// User analytics
router.get('/user', getUserAnalytics);

// Agency analytics (requires advanced analytics feature)
router.get('/agency', authorize('agency'), checkFeatureAccess('advancedAnalytics'), getAgencyAnalytics);

// Admin analytics
router.get('/admin', authorize('admin', 'owner'), getAdminAnalytics);

// Admin financial analytics
router.get('/admin/financial', authorize('admin', 'owner'), getAdminFinancialAnalytics);

// Generate commission report
router.post('/admin/commission-report', authorize('admin', 'owner'), generateCommissionReport);

export default router;