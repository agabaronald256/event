import express from 'express';
import { protect } from '../middleware/auth';
import {
  createOrder,
  getOrder,
  getUserOrders,
  getUserTickets,
  cancelOrder
} from '../controllers/checkoutController';

const router = express.Router();

router.use('/events', protect);
router.use('/orders', protect);
router.use('/user', protect);

router.post('/events/:id/purchase', createOrder);
router.get('/orders/:orderId', getOrder);
router.get('/orders', getUserOrders);
router.put('/orders/:orderId/cancel', cancelOrder);

router.get('/user/tickets', getUserTickets);

export default router;
