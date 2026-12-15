import express from 'express';
import { body } from 'express-validator';
import {
  register,
  login,
  logout,
  getMe,
  forgotPassword,
  resetPassword,
  verifyEmail,
  updateProfile,
  getCsrfToken
} from '../controllers/authController';
import { protect } from '../middleware/auth';

const router = express.Router();

router.post('/register', [
  body('firstName').notEmpty().withMessage('First name is required'),
  body('lastName').notEmpty().withMessage('Last name is required'),
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('role').isIn(['user', 'agency']).withMessage('Invalid role')
], register);

router.post('/login', [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required')
], login);

router.post('/logout', logout);

router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.post('/forgot-password', [body('email').isEmail().withMessage('Please provide a valid email')], forgotPassword);
router.put('/reset-password/:resetToken', [body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters')], resetPassword);
router.get('/verify-email/:token', verifyEmail);

// CSRF token for payment forms
router.get('/csrf-token', protect, getCsrfToken);

export default router;
