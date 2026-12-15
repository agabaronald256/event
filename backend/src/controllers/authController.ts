import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import { db } from '../utils/db';
import { User } from '../types/database';
import { sendEmail } from '../utils/sendEmail';
import { createOneTimeToken, createSessionToken, hashOneTimeToken, hashPassword, verifyPassword } from '../utils/authTokens';
import { getLogger } from '../utils/logger';

const log = getLogger('authController.ts');

interface AuthRequest extends Request { user?: User; }

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: (process.env.NODE_ENV === 'production' ? 'none' : 'lax') as 'none' | 'lax',
  path: '/',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const createAuthToken = async (userId: string, purpose: 'password_reset' | 'email_verification', lifetimeHours: number) => {
  const token = createOneTimeToken();
  await db.query(
    `INSERT INTO auth_tokens (user_id, token_hash, purpose, expires_at)
     VALUES ($1, $2, $3, NOW() + ($4::int * INTERVAL '1 hour'))`,
    [userId, hashOneTimeToken(token), purpose, lifetimeHours],
  );
  return token;
};

export const register = async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { firstName, lastName, password, role, agencyDetails } = req.body;
  const email = String(req.body.email || '').trim().toLowerCase();
  if (!['user', 'agency'].includes(role)) return res.status(400).json({ message: 'Invalid role' });

  try {
    const passwordHash = await hashPassword(password);
    const user = await db.transaction(async client => {
      const inserted = await client.query<User>(
        `INSERT INTO users (first_name, last_name, email, role, is_verified, agency_details)
         VALUES ($1, $2, $3, $4, false, $5::jsonb)
         RETURNING id, first_name, last_name, email, role, is_verified, agency_details, phone, avatar, created_at, updated_at`,
        [firstName.trim(), lastName.trim(), email, role, role === 'agency'
          ? JSON.stringify({ ...(agencyDetails || {}), isApproved: true, paymentStatus: 'completed', subscriptionPlan: 'basic' })
          : JSON.stringify({})],
      );
      const created = inserted.rows[0];
      await client.query('INSERT INTO user_credentials (user_id, password_hash) VALUES ($1, $2)', [created.id, passwordHash]);
      return created;
    });

    if (role === 'agency') {
      try {
        const SubscriptionService = (await import('../services/SubscriptionService')).default;
        await new SubscriptionService().createSubscription(user.id, 'starter', 'monthly');
      } catch (error) {
        log.error('Failed to create default agency subscription', { error });
      }
    }

    try {
      const token = await createAuthToken(user.id, 'email_verification', 24);
      const verifyUrl = `${process.env.FRONTEND_URL}/verify-email/${encodeURIComponent(token)}`;
      await sendEmail({
        email,
        subject: 'Verify your Evince Events account',
        message: `Hello ${firstName}, open this link to verify your email: ${verifyUrl}`,
        html: `<p>Hello ${escapeHtml(firstName)},</p><p><a href="${verifyUrl}">Verify your email</a></p><p>This link expires in 24 hours.</p>`,
      });
    } catch (error) {
      log.error('Verification email could not be sent', { userId: user.id, error });
    }

    res.cookie('token', createSessionToken(user.id), COOKIE_OPTIONS);
    return res.status(201).json({
      success: true,
      user: {
        id: user.id,
        firstName: user.first_name,
        lastName: user.last_name,
        email: user.email,
        role: user.role,
        isVerified: user.is_verified,
        agencyDetails: user.agency_details,
      },
    });
  } catch (error: any) {
    if (error.code === '23505') return res.status(400).json({ message: 'User already exists' });
    log.error('Registration error', { error });
    return res.status(500).json({ message: 'Registration failed' });
  }
};

export const login = async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const result = await db.query<User & { password_hash: string }>(
      `SELECT u.id, u.first_name, u.last_name, u.email, u.role, u.is_verified,
              u.agency_details, u.phone, u.avatar, c.password_hash
       FROM users u JOIN user_credentials c ON c.user_id = u.id
       WHERE lower(u.email) = lower($1)`,
      [email],
    );
    const user = result.rows[0];
    if (!user || !(await verifyPassword(String(req.body.password || ''), user.password_hash))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    res.cookie('token', createSessionToken(user.id), COOKIE_OPTIONS);
    return res.json({
      success: true,
      user: {
        id: user.id,
        firstName: user.first_name,
        lastName: user.last_name,
        email: user.email,
        role: user.role,
        isVerified: user.is_verified,
        agencyDetails: user.agency_details,
      },
    });
  } catch (error) {
    log.error('Login error', { error });
    return res.status(500).json({ message: 'Login failed' });
  }
};

export const logout = async (_req: Request, res: Response) => {
  res.clearCookie('token', COOKIE_OPTIONS);
  res.json({ success: true, message: 'Logged out successfully' });
};

export const getMe = async (req: AuthRequest, res: Response) => {
  try {
    const user = await db.findById<User>('users', req.user?.id || '');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({
      success: true,
      user: {
        id: user.id,
        firstName: user.first_name,
        lastName: user.last_name,
        email: user.email,
        phone: user.phone,
        avatar: user.avatar,
        role: user.role,
        isVerified: user.is_verified,
        agencyDetails: user.agency_details,
        createdAt: user.created_at,
      },
    });
  } catch (error) {
    log.error('Get current user error', { error });
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateProfile = async (req: AuthRequest, res: Response) => {
  try {
    const updates: Record<string, any> = {};
    for (const [clientKey, dbKey] of Object.entries({ firstName: 'first_name', lastName: 'last_name', phone: 'phone', avatar: 'avatar' })) {
      if (req.body[clientKey] !== undefined) updates[dbKey] = req.body[clientKey];
    }
    const user = await db.update('users', req.user?.id || '', updates);
    res.json({ success: true, user });
  } catch (error) {
    log.error('Update profile error', { error });
    res.status(500).json({ message: 'Server error' });
  }
};

export const forgotPassword = async (req: Request, res: Response) => {
  const genericResponse = { message: 'If an account exists for that email, a password reset link has been sent.' };
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const user = await db.findOne<User>('users', { email });
    if (user) {
      const token = await createAuthToken(user.id, 'password_reset', 1);
      const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${encodeURIComponent(token)}`;
      await sendEmail({
        email,
        subject: 'Reset your Evince Events password',
        message: `Open this link to reset your password: ${resetUrl}`,
        html: `<p>Open <a href="${resetUrl}">this secure link</a> to reset your password. It expires in one hour.</p>`,
      });
    }
    res.json(genericResponse);
  } catch (error) {
    log.error('Forgot password error', { error });
    res.json(genericResponse);
  }
};

export const resetPassword = async (req: Request, res: Response) => {
  const token = String(req.params.resetToken || '');
  const password = String(req.body.password || '');
  if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters' });
  try {
    const passwordHash = await hashPassword(password);
    const consumed = await db.transaction(async client => {
      const found = await client.query(
        `SELECT id, user_id FROM auth_tokens
         WHERE token_hash = $1 AND purpose = 'password_reset'
           AND consumed_at IS NULL AND expires_at > NOW()
         FOR UPDATE`,
        [hashOneTimeToken(token)],
      );
      if (!found.rowCount) return false;
      await client.query(
        `INSERT INTO user_credentials (user_id, password_hash) VALUES ($1, $2)
         ON CONFLICT (user_id) DO UPDATE SET password_hash = EXCLUDED.password_hash, updated_at = NOW()`,
        [found.rows[0].user_id, passwordHash],
      );
      await client.query('UPDATE auth_tokens SET consumed_at = NOW() WHERE id = $1', [found.rows[0].id]);
      return true;
    });
    if (!consumed) return res.status(400).json({ message: 'Reset link is invalid or expired' });
    return res.json({ success: true, message: 'Password updated successfully' });
  } catch (error) {
    log.error('Reset password error', { error });
    return res.status(500).json({ message: 'Password reset failed' });
  }
};

export const verifyEmail = async (req: Request, res: Response) => {
  try {
    const result = await db.transaction(async client => {
      const token = await client.query(
        `SELECT id, user_id FROM auth_tokens
         WHERE token_hash = $1 AND purpose = 'email_verification'
           AND consumed_at IS NULL AND expires_at > NOW()
         FOR UPDATE`,
        [hashOneTimeToken(String(req.params.token || ''))],
      );
      if (!token.rowCount) return false;
      await client.query('UPDATE users SET is_verified = true, updated_at = NOW() WHERE id = $1', [token.rows[0].user_id]);
      await client.query('UPDATE auth_tokens SET consumed_at = NOW() WHERE id = $1', [token.rows[0].id]);
      return true;
    });
    if (!result) return res.status(400).json({ success: false, message: 'Verification link is invalid or expired' });
    return res.json({ success: true, message: 'Email verified successfully' });
  } catch (error) {
    log.error('Verify email error', { error });
    return res.status(500).json({ success: false, message: 'Email verification failed' });
  }
};

export const getCsrfToken = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ success: false, message: 'Authentication required' });
    const { generateCsrfToken } = await import('../middleware/security');
    return res.json({ success: true, csrfToken: generateCsrfToken(userId) });
  } catch (error) {
    log.error('CSRF token generation error', { error });
    return res.status(500).json({ success: false, message: 'Failed to generate CSRF token' });
  }
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]!));
}
