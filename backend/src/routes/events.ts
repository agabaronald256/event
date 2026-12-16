import express from 'express';
import { body } from 'express-validator';
import { 
  createEvent,
  getEvents,
  getEvent,
  updateEvent,
  deleteEvent,
  approveEvent,
  getFeaturedEvents,
  getTrendingEvents,
  getEventsByCategory,
  updateEventStatus,
  getSimilarEvents,
  getEventReviews,
  getUpcomingEvents,
  getPastEvents
} from '../controllers/eventController';
import { scanTicket, getScanStats } from '../controllers/ticketController';
import { protect, optionalProtect, authorize, checkAgencyApproval } from '../middleware/auth';
import { checkEventCreationLimit, checkEventTicketLimit } from '../middleware/planEnforcement';

const router = express.Router();

import { uploadEventImages, uploadEventImagesWithFeatured } from '../middleware/upload';

router.route('/')
  .get(optionalProtect, getEvents)
  .post(protect, authorize('agency'), checkAgencyApproval, checkEventCreationLimit, uploadEventImagesWithFeatured, checkEventTicketLimit, createEvent);

// Special routes MUST come before /:id to avoid conflicts
router.get('/featured', getFeaturedEvents);
router.get('/trending', getTrendingEvents);
router.get('/category/:category', getEventsByCategory);
router.get('/upcoming', getUpcomingEvents);
router.get('/past', getPastEvents);

// Event detail routes with specific paths (before /:id)
router.get('/:id/similar', getSimilarEvents);
router.get('/:id/reviews', getEventReviews);
router.put('/:id/approve', protect, authorize('owner'), approveEvent);
router.put('/:id/status', protect, authorize('agency', 'owner'), updateEventStatus);

// Ticket scanning routes (for event organizers)
router.post('/:id/scan-ticket', protect, authorize('agency'), scanTicket);
router.get('/:id/scan-stats', protect, authorize('agency'), getScanStats);

// Generic /:id routes MUST be last
router.route('/:id')
  .get(getEvent)
  .put(protect, authorize('agency'), updateEvent)
  .delete(protect, authorize('agency', 'owner'), deleteEvent);

export default router;
