import express from 'express';
import { registerForFreeEvent, checkIfEventIsFree } from '../controllers/freeEventController';
import { protect } from '../middleware/auth';

const router = express.Router();

// Check if event is free
router.get('/:eventId/is-free', checkIfEventIsFree);

// Register for free event (requires authentication)
router.post('/:eventId/register', protect, registerForFreeEvent);

export default router;
