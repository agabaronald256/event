import { Request, Response, NextFunction } from 'express';
import { db } from '../utils/db';
import { User } from '../types/database';
import { verifySessionToken } from '../utils/authTokens';

interface AuthRequest extends Request {
  user?: User;
}

export const protect = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const token = readToken(req);
    if (!token) {
      return res.status(401).json({ message: 'Not authorized, no token' });
    }
    const { id } = verifySessionToken(token);
    const user = await db.findById<User>('users', id);

    if (!user) {
      return res.status(401).json({ message: 'Not authorized, user not found' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

function readToken(req: Request): string | undefined {
  const authorization = req.headers.authorization;
  if (authorization?.startsWith('Bearer ')) return authorization.slice(7).trim();
  return req.cookies?.token;
}

export const optionalProtect = async (req: AuthRequest, _res: Response, next: NextFunction) => {
  const token = readToken(req);
  if (!token) return next();
  try {
    const { id } = verifySessionToken(token);
    req.user = await db.findById<User>('users', id) || undefined;
  } catch {
    req.user = undefined;
  }
  next();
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
