import crypto from 'crypto';
import { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import { getLogger } from '../utils/logger';

const log = getLogger('security.ts');

/**
 * Rate limiting middleware for payment endpoints
 * Prevents abuse and brute force attacks on payment processing
 * 
 * Limits:
 * - 10 requests per 15 minutes per IP for payment initiation
 * - 20 requests per 15 minutes per IP for payment verification
 */
export const paymentRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 10 requests per windowMs
  message: 'Too many payment requests from this IP, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
  // Skip rate limiting for successful requests to allow legitimate retries
  skipSuccessfulRequests: false,
  // Custom key generator to rate limit by IP
  keyGenerator: (req: Request) => {
    return req.ip || req.socket.remoteAddress || 'unknown';
  }
});

/**
 * More lenient rate limiter for payment verification
 * Allows more requests since users may refresh the callback page
 */
export const verificationRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // Limit each IP to 20 requests per windowMs
  message: 'Too many verification requests from this IP, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request) => {
    return req.ip || req.socket.remoteAddress || 'unknown';
  }
});

/**
 * Strict rate limiter for webhook endpoints
 * Webhooks should be infrequent, so we use stricter limits
 */
export const webhookRateLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 50, // Allow up to 50 webhooks per 5 minutes (generous for legitimate traffic)
  message: 'Too many webhook requests',
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request) => {
    return req.ip || req.socket.remoteAddress || 'unknown';
  }
});

/**
 * CSRF token generation and validation middleware
 * Protects against Cross-Site Request Forgery attacks on payment forms
 * 
 * Usage:
 * 1. Call generateCsrfToken() to create a token for the session
 * 2. Include the token in payment forms
 * 3. Use validateCsrfToken middleware to verify the token on submission
 */

// Store for CSRF tokens (in production, use Redis or session store)
const csrfTokenStore = new Map<string, { token: string; expires: number }>();

/**
 * Generates a CSRF token for a user session
 * Token is valid for 1 hour
 */
export const generateCsrfToken = (userId: string): string => {
  const token = crypto.randomBytes(32).toString('hex');
  const expires = Date.now() + (60 * 60 * 1000); // 1 hour

  csrfTokenStore.set(userId, { token, expires });

  // Clean up expired tokens periodically
  if (Math.random() < 0.01) { // 1% chance on each call
    cleanupExpiredTokens();
  }

  return token;
};

/**
 * Validates CSRF token from request
 * Checks both header and body for token
 */
export const validateCsrfToken = (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id;

  if (!userId) {
    return res.status(401).json({ 
      success: false, 
      message: 'Authentication required' 
    });
  }

  // Get token from header or body
  const token = req.headers['x-csrf-token'] as string || req.body.csrfToken;

  if (!token) {
    return res.status(403).json({ 
      success: false, 
      message: 'CSRF token missing' 
    });
  }

  const stored = csrfTokenStore.get(userId);

  if (!stored) {
    return res.status(403).json({ 
      success: false, 
      message: 'CSRF token not found or expired' 
    });
  }

  if (stored.expires < Date.now()) {
    csrfTokenStore.delete(userId);
    return res.status(403).json({ 
      success: false, 
      message: 'CSRF token expired' 
    });
  }

  if (stored.token !== token) {
    return res.status(403).json({ 
      success: false, 
      message: 'Invalid CSRF token' 
    });
  }

  // Token is valid, continue
  next();
};

/**
 * Cleanup expired CSRF tokens
 */
function cleanupExpiredTokens() {
  const now = Date.now();
  for (const [userId, data] of csrfTokenStore.entries()) {
    if (data.expires < now) {
      csrfTokenStore.delete(userId);
    }
  }
}

/**
 * Webhook signature verification middleware
 * Verifies that webhooks are genuinely from the payment gateway
 * Uses HMAC-SHA256 with timing-safe comparison
 */
export const verifyWebhookSignature = (req: Request, res: Response, next: NextFunction) => {
  const signature = req.headers['verif-hash'] as string;
  const webhookSecret = process.env.FLUTTERWAVE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    log.error('FLUTTERWAVE_WEBHOOK_SECRET not configured');
    return res.status(500).json({ 
      success: false, 
      message: 'Webhook verification not configured' 
    });
  }

  if (!signature) {
    log.warn('Webhook received without signature');
    return res.status(403).json({ 
      success: false, 
      message: 'Webhook signature missing' 
    });
  }

  // HMAC-SHA256 verification of raw body
  const rawBody = (req as any).rawBody || JSON.stringify(req.body);
  const computedSignature = crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBody)
    .digest('hex');

  try {
    if (crypto.timingSafeEqual(Buffer.from(computedSignature), Buffer.from(signature))) {
      return next();
    }
  } catch {}

  // Fallback for Flutterwave webhooks (verif-hash = webhook secret)
  const secretHash = crypto.createHash('sha256').update(webhookSecret).digest();
  const sigHash = crypto.createHash('sha256').update(signature).digest();
  try {
    if (crypto.timingSafeEqual(secretHash, sigHash)) {
      return next();
    }
  } catch {}

  log.warn('Invalid webhook signature received');
  return res.status(403).json({ 
    success: false, 
    message: 'Invalid webhook signature' 
  });
};

/**
 * Audit logging middleware for financial transactions
 * Logs all payment-related operations for compliance and debugging
 */
export const auditLog = (action: string) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user?.id || 'anonymous';
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const userAgent = req.headers['user-agent'] || 'unknown';

    // Log the action
    const logEntry = {
      timestamp: new Date().toISOString(),
      action,
      userId,
      ip,
      userAgent,
      method: req.method,
      path: req.path,
      params: req.params,
      // Don't log sensitive data like card numbers
      body: sanitizeLogData(req.body)
    };

    log.info('[AUDIT]', JSON.stringify(logEntry));

    // Store in database for permanent record
    try {
      const { db } = await import('../utils/db');
      await db.create('audit_logs', logEntry);
    } catch (error) {
      log.error('Failed to store audit log', { error });
    }

    next();
  };
};

/**
 * Sanitizes log data to remove sensitive information
 * Ensures PCI compliance by never logging card data
 */
function sanitizeLogData(data: any): any {
  if (!data || typeof data !== 'object') {
    return data;
  }

  const sanitized = { ...data };

  // Remove sensitive fields
  const sensitiveFields = [
    'cardNumber',
    'cvv',
    'cvv2',
    'pin',
    'password',
    'cardCvv',
    'cardPin',
    'accountNumber',
    'routingNumber'
  ];

  for (const field of sensitiveFields) {
    if (field in sanitized) {
      sanitized[field] = '[REDACTED]';
    }
  }

  // Recursively sanitize nested objects
  for (const key in sanitized) {
    if (typeof sanitized[key] === 'object' && sanitized[key] !== null) {
      sanitized[key] = sanitizeLogData(sanitized[key]);
    }
  }

  return sanitized;
}

/**
 * PCI compliance middleware
 * Ensures no card data is stored or logged
 * Validates that payment processing follows PCI DSS requirements
 */
export const pciCompliance = (req: Request, res: Response, next: NextFunction) => {
  // Check if request contains any card data
  const body = JSON.stringify(req.body);
  const query = JSON.stringify(req.query);

  // Patterns that might indicate card data
  const cardPatterns = [
    /\b\d{13,19}\b/, // Card numbers (13-19 digits)
    /\b\d{3,4}\b.*cvv/i, // CVV patterns
    /card.*number/i,
    /credit.*card/i
  ];

  for (const pattern of cardPatterns) {
    if (pattern.test(body) || pattern.test(query)) {
      log.error('PCI VIOLATION: Potential card data detected in request');
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid request: Card data should not be sent to this endpoint. Use payment gateway hosted page.' 
      });
    }
  }

  // Ensure HTTPS in production
  if (process.env.NODE_ENV === 'production' && !req.secure) {
    return res.status(403).json({ 
      success: false, 
      message: 'HTTPS required for payment operations' 
    });
  }

  next();
};

/**
 * Security headers middleware
 * Adds security headers to all responses
 */
export const securityHeaders = (req: Request, res: Response, next: NextFunction) => {
  // Prevent clickjacking
  res.setHeader('X-Frame-Options', 'DENY');
  
  // Prevent MIME type sniffing
  res.setHeader('X-Content-Type-Options', 'nosniff');
  
  // Enable XSS protection
  res.setHeader('X-XSS-Protection', '1; mode=block');
  
  // Strict transport security (HTTPS only)
  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  
  // Content Security Policy
  res.setHeader('Content-Security-Policy', "default-src 'self'");
  
  next();
};

/**
 * Request validation middleware
 * Validates and sanitizes input data
 */
export const validatePaymentRequest = (req: Request, res: Response, next: NextFunction) => {
  const { eventId, tickets, currency, customerInfo } = req.body;

  // Validate required fields
  if (!eventId || !tickets || !Array.isArray(tickets) || tickets.length === 0) {
    return res.status(400).json({ 
      success: false, 
      message: 'Invalid payment request: Missing required fields' 
    });
  }

  // Validate currency
  const validCurrencies = ['UGX', 'USD', 'EUR', 'GBP', 'KES', 'TZS', 'RWF'];
  if (currency && !validCurrencies.includes(currency)) {
    return res.status(400).json({ 
      success: false, 
      message: 'Invalid currency' 
    });
  }

  // Validate ticket quantities
  for (const ticket of tickets) {
    if (!ticket.ticketType || !ticket.quantity) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid ticket data' 
      });
    }

    if (ticket.quantity < 1 || ticket.quantity > 100) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid ticket quantity (must be between 1 and 100)' 
      });
    }
  }

  // Validate customer info if provided
  if (customerInfo) {
    if (customerInfo.email && !isValidEmail(customerInfo.email)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid email address' 
      });
    }

    if (customerInfo.phone && !isValidPhone(customerInfo.phone)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid phone number' 
      });
    }
  }

  next();
};

/**
 * Email validation helper
 */
function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Phone validation helper
 */
function isValidPhone(phone: string): boolean {
  // Allow international format with + and digits
  const phoneRegex = /^\+?[\d\s-()]+$/;
  return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
}
