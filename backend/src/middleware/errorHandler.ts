import { Request, Response, NextFunction } from 'express';
import { getLogger } from '../utils/logger';

const log = getLogger('errorHandler.ts');

interface CustomError extends Error {
  statusCode?: number;
  code?: string;
  details?: any;
}

export const errorHandler = (err: CustomError, req: Request, res: Response, next: NextFunction) => {
  log.error('Unhandled error', { method: req.method, path: req.originalUrl, error: err });

  if (err.code) {
    const pgError = err;
    if (pgError.code === '23505') {
      return res.status(409).json({
        success: false,
        error: 'Duplicate value violates unique constraint',
      });
    }
    if (pgError.code === '23503') {
      return res.status(400).json({
        success: false,
        error: 'Referenced record not found',
      });
    }
    if (pgError.code === '23502') {
      return res.status(400).json({
        success: false,
        error: 'Required field is missing',
      });
    }
    if (pgError.code === '42P01') {
      return res.status(500).json({
        success: false,
        error: 'Database table not found',
      });
    }
    return res.status(400).json({
      success: false,
      error: pgError.message || 'Database error',
    });
  }

  res.status(err.statusCode || 500).json({
    success: false,
    error: err.message || 'Server Error',
  });
};
