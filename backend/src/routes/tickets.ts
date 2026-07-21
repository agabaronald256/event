import express from 'express';
import { 
  getUserTickets, 
  getTicketDetails, 
  downloadTicket,
  scanTicket,
  getScanStats,
  getUserStats
} from '../controllers/ticketController';
import { protect } from '../middleware/auth';

const router = express.Router();

// Protect all routes
router.use(protect);

// User ticket routes
router.get('/my-tickets', getUserTickets);
router.get('/stats', getUserStats);
router.get('/:ticketId', getTicketDetails);
router.get('/:ticketId/download', downloadTicket);

export default router;