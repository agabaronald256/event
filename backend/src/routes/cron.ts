import express from 'express';
import { getCronJobsStatus, triggerCronJob, getAvailableJobs } from '../controllers/cronController';
import { protect, authorize } from '../middleware/auth';

const router = express.Router();

/**
 * @route   GET /api/cron/jobs
 * @desc    Get list of available cron jobs
 * @access  Admin
 */
router.get('/jobs', protect, authorize('admin'), getAvailableJobs);

/**
 * @route   GET /api/cron/status
 * @desc    Get status of all cron jobs
 * @access  Admin
 */
router.get('/status', protect, authorize('admin'), getCronJobsStatus);

/**
 * @route   POST /api/cron/trigger/:jobName
 * @desc    Manually trigger a specific cron job
 * @access  Admin
 */
router.post('/trigger/:jobName', protect, authorize('admin'), triggerCronJob);

export default router;
