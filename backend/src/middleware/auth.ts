import { Request, Response, NextFunction } from 'express';
import { getSupabase } from '../config/supabase';
import { db } from '../utils/db';
import { User } from '../types/database';

interface AuthRequest extends Request {
  user?: User;
}

export const protect = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    let token: string | undefined;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies?.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return res.status(401).json({ message: 'Not authorized, no token' });
    }

    const supabase = getSupabase();
    const { data: authData, error: authError } = await supabase.auth.getUser(token);

    if (authError || !authData?.user) {
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }

    const user = await db.findById<User>('users', authData.user.id);

    if (!user) {
      return res.status(401).json({ message: 'Not authorized, user not found' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

export const authorize = (...roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `User role ${req.user?.role} is not authorized to access this route`,
      });
    }
    next();
  };
};

export const checkAgencyApproval = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (req.user?.role === 'agency' && !req.user.agency_details?.isApproved) {
    return res.status(403).json({
      message: 'Agency account is pending approval',
    });
  }
  next();
};
