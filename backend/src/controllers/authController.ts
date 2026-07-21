import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import { getSupabase } from '../config/supabase';
import { db } from '../utils/db';
import { User } from '../types/database';
import { sendEmail } from '../utils/sendEmail';
import { getLogger } from '../utils/logger';

const log = getLogger('authController.ts');

interface AuthRequest extends Request {
  user?: User;
}

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true,
  sameSite: (process.env.NODE_ENV === 'production' ? 'none' : 'lax') as 'none' | 'lax',
  path: '/',
  maxAge: 7 * 24 * 60 * 60 * 1000
};

export const register = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { firstName, lastName, email, password, role, agencyDetails } = req.body;

    const existingUser = await db.findOne('users', { email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const { data: authData, error: authError } = await getSupabase().auth.signUp({
      email,
      password,
      options: {
        data: { firstName, lastName, role }
      }
    });

    if (authError) {
      return res.status(400).json({ message: authError.message });
    }

    if (!authData.user) {
      return res.status(500).json({ message: 'Failed to create user' });
    }

    const userData: any = {
      id: authData.user.id,
      first_name: firstName,
      last_name: lastName,
      email,
      role: role || 'user',
    };

    if (role === 'agency' && agencyDetails) {
      userData.agency_details = agencyDetails;
    }

    const user = await db.create('users', userData);

    if (role === 'agency') {
      try {
        const SubscriptionService = (await import('../services/SubscriptionService')).default;
        const subscriptionService = new SubscriptionService();
        await subscriptionService.createSubscription(
          authData.user.id,
          'starter',
          'monthly'
        );
        log.info(`✅ Default Starter subscription created for agency: ${email}`);
      } catch (error) {
        log.error('Failed to create default subscription', { error });
      }
    }

    log.info(`✅ User registered: ${email}`);

    if (authData.session?.access_token) {
      res.cookie('token', authData.session.access_token, COOKIE_OPTIONS);
    }

    res.status(201).json({
      success: true,
      user: {
        id: authData.user.id,
        firstName: user?.first_name,
        lastName: user?.last_name,
        email: user?.email,
        role: user?.role,
        isVerified: user?.is_verified
      }
    });
  } catch (error) {
    log.error('Registration error', { error });
    res.status(500).json({ message: 'Server error' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    const { data: authData, error: authError } = await getSupabase().auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const user = await db.findOne('users', { email });

    if (authData.session?.access_token) {
      res.cookie('token', authData.session.access_token, COOKIE_OPTIONS);
    }

    res.json({
      success: true,
      user: {
        id: user?.id,
        firstName: user?.first_name,
        lastName: user?.last_name,
        email: user?.email,
        role: user?.role,
        isVerified: user?.is_verified,
        agencyDetails: user?.agency_details
      }
    });
  } catch (error) {
    log.error('Login error', { error });
    res.status(500).json({ message: 'Server error' });
  }
};

export const logout = async (_req: Request, res: Response) => {
  res.clearCookie('token', { path: '/' });
  res.json({ success: true, message: 'Logged out successfully' });
};

export const getMe = async (req: AuthRequest, res: Response) => {
  try {
    const user = await db.findById('users', req.user?.id || '');
    res.json({
      success: true,
      user
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateProfile = async (req: AuthRequest, res: Response) => {
  try {
    const { firstName, lastName, phone, avatar } = req.body;

    const user = await db.update('users', req.user?.id || '', {
      first_name: firstName,
      last_name: lastName,
      phone,
      avatar
    });

    res.json({
      success: true,
      user
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const forgotPassword = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;

    const { error } = await getSupabase().auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.FRONTEND_URL}/reset-password`,
    });

    if (error) throw error;

    res.json({ message: 'Password reset email sent' });
  } catch (error) {
    log.error('Forgot password error', { error });
    res.status(500).json({ message: 'Server error' });
  }
};

export const resetPassword = async (req: AuthRequest, res: Response) => {
  try {
    const { password } = req.body;

    const { error } = await getSupabase().auth.updateUser({ password });

    if (error) throw error;

    res.json({
      success: true,
      message: 'Password updated successfully'
    });
  } catch (error) {
    log.error('Reset password error', { error });
    res.status(500).json({ message: 'Server error' });
  }
};

export const verifyEmail = async (req: Request, res: Response) => {
  try {
    const { error } = await getSupabase().auth.verifyOtp({
      token_hash: req.params.token,
      type: 'signup',
    });

    if (error) throw error;

    res.json({
      success: true,
      message: 'Email verified successfully'
    });
  } catch (error) {
    log.error('Verify email error', { error });
    res.status(500).json({ message: 'Server error' });
  }
};

export const getCsrfToken = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ 
        success: false, 
        message: 'Authentication required' 
      });
    }

    const { generateCsrfToken } = await import('../middleware/security');
    const token = generateCsrfToken(userId);

    res.json({
      success: true,
      csrfToken: token
    });
  } catch (error) {
    log.error('CSRF token generation error', { error });
    res.status(500).json({ 
      success: false, 
      message: 'Failed to generate CSRF token' 
    });
  }
};
