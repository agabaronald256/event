import express from 'express';
import {
  getDashboard,
  getAlerts,
  acknowledgeAlert,
  resolveAlert,
  getPaymentLogs,
  getGatewayHealth,
  triggerHealthCheck,
  getAlertStatistics
} from '../controllers/monitoringController';
import { protect, authorize } from '../middleware/auth';

const router = express.Router();

// All monitoring routes require admin authentication
router.use(protect);
router.use(authorize('admin'));

/**
 * @route   GET /api/monitoring/dashboard
 * @desc    Get monitoring dashboard data
 * @access  Admin
 */
router.get('/dashboard', getDashboard);

/**
 * @route   GET /api/monitoring/alerts
 * @desc    Get all system alerts with filtering
 * @access  Admin
 */
router.get('/alerts', getAlerts);

/**
 * @route   POST /api/monitoring/alerts/:alertId/acknowledge
 * @desc    Acknowledge an alert
 * @access  Admin
 */
router.post('/alerts/:alertId/acknowledge', acknowledgeAlert);

/**
 * @route   POST /api/monitoring/alerts/:alertId/resolve
 * @desc    Resolve an alert
 * @access  Admin
 */
router.post('/alerts/:alertId/resolve', resolveAlert);

/**
 * @route   GET /api/monitoring/alerts/statistics
 * @desc    Get alert statistics
 * @access  Admin
 */
router.get('/alerts/statistics', getAlertStatistics);

/**
 * @route   GET /api/monitoring/payment-logs
 * @desc    Get payment logs with filtering
 * @access  Admin
 */
router.get('/payment-logs', getPaymentLogs);

/**
 * @route   GET /api/monitoring/gateway-health
 * @desc    Get gateway health history
 * @access  Admin
 */
router.get('/gateway-health', getGatewayHealth);

/**
 * @route   POST /api/monitoring/gateway-health/check
 * @desc    Trigger manual gateway health check
 * @access  Admin
 */
router.post('/gateway-health/check', triggerHealthCheck);

export default router;
