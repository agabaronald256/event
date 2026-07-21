import express from 'express';
import {
  initiatePayment,
  verifyPayment,
  getPaymentHistory,
  flutterwaveWebhook,
  refundOrder,
  getOrderDetails,
  getPaymentLogs
} from '../controllers/paymentController';
import { protect } from '../middleware/auth';
import {
  paymentRateLimiter,
  verificationRateLimiter,
  webhookRateLimiter,
  validateCsrfToken,
  verifyWebhookSignature,
  auditLog,
  pciCompliance,
  validatePaymentRequest
} from '../middleware/security';

const router = express.Router();

// Payment initiation and verification with security middleware
router.post(
  '/initiate',
  protect,
  paymentRateLimiter,
  pciCompliance,
  validatePaymentRequest,
  validateCsrfToken,
  auditLog('payment_initiate'),
  initiatePayment
);

router.post(
  '/verify/:reference',
  protect,
  verificationRateLimiter,
  auditLog('payment_verify'),
  verifyPayment
);

// Payment history and details
router.get('/history', protect, getPaymentHistory);
router.get('/order/:orderId', protect, auditLog('order_view'), getOrderDetails);
router.get('/logs/:orderId', protect, auditLog('payment_logs_view'), getPaymentLogs);

// Refunds with security
router.post(
  '/refund/:orderId',
  protect,
  paymentRateLimiter,
  validateCsrfToken,
  auditLog('payment_refund'),
  refundOrder
);

// Webhooks with signature verification and rate limiting
router.post(
  '/webhook/flutterwave',
  webhookRateLimiter,
  verifyWebhookSignature,
  auditLog('webhook_received'),
  flutterwaveWebhook
);

export default router;
