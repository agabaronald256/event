import express from 'express';
import {
  getAllUsers,
  getUser,
  updateUser,
  deleteUser,
  approveAgency,
  verifyUser
} from '../controllers/userController';
import { protect, authorize } from '../middleware/auth';

const router = express.Router();

router.get('/', protect, authorize('owner'), getAllUsers);
router.get('/:id', protect, getUser);
router.put('/:id', protect, updateUser);
router.delete('/:id', protect, authorize('owner'), deleteUser);
router.put('/:id/approve-agency', protect, authorize('owner'), approveAgency);
router.put('/:id/verify', protect, authorize('owner'), verifyUser);

export default router;
