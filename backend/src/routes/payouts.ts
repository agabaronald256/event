import express from 'express';
import {
  getOrganizerEarnings,
  getPayoutHistory,
  getPayoutDetails,
  getEscrowTransactions,
  requestPayout,
  getEarningsByEvent
} from '../controllers/payoutController';
import { protect } from '../middleware/auth';

const router = express.Router();

// All routes require authentication
router.get('/earnings', protect, getOrganizerEarnings);
router.get('/earnings/by-event', protect, getEarningsByEvent);
router.get('/history', protect, getPayoutHistory);
router.get('/escrow', protect, getEscrowTransactions);
router.get('/:payoutId', protect, getPayoutDetails);
router.post('/request', protect, requestPayout);

export default router;
