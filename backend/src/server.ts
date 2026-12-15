import express from 'express';
import path from 'path';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import morgan from 'morgan';
import requestId from 'express-request-id';
import verifyConnection from './config/database';
import { validatePaymentConfig } from './config/payment';
import { getLogger, stream } from './utils/logger';
import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import eventRoutes from './routes/events';
import ticketRoutes from './routes/tickets';
import paymentRoutes from './routes/payments';
import analyticsRoutes from './routes/analytics';
import checkoutRoutes from './routes/checkout';
import agencyPaymentRoutes from './routes/agencyPayment';
import subscriptionRoutes from './routes/subscriptions';
import payoutRoutes from './routes/payouts';
import cronRoutes from './routes/cron';
import monitoringRoutes from './routes/monitoring';
import freeEventRoutes from './routes/freeEvents';
import { errorHandler } from './middleware/errorHandler';
import { db } from './utils/db';
import { cronJobService } from './services/CronJobService';
import { MonitoringJobService } from './services/MonitoringJobService';

dotenv.config();

const normalizeOrigin = (value: string): string | null => {
  try {
    const trimmed = value.trim();
    const withScheme = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : `${process.env.NODE_ENV === 'production' ? 'https' : 'http'}://${trimmed}`;
    return new URL(withScheme).origin;
  } catch {
    return null;
  }
};

const defaultOrigins = [
  'http://localhost:3000',
  'http://localhost:3001',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:3001',
  'https://events.netivon.com',
  'https://evince-event.vercel.app',
];
const frontendOrigin = process.env.FRONTEND_URL ? normalizeOrigin(process.env.FRONTEND_URL) : null;
const appOrigins = [...defaultOrigins, ...(frontendOrigin ? [frontendOrigin] : [])];

const app = express();
app.disable('x-powered-by');
app.use(requestId());
app.use(morgan(':method :url :status :response-time ms', { stream }));
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: appOrigins,
    methods: ["GET", "POST"],
    credentials: true
  }
});

const log = getLogger('server.ts');

try {
  validatePaymentConfig();
} catch (error: any) {
  log.error('❌ Payment configuration error', { error: error.message });
  log.warn('Application will continue but payment features may not work.');
}

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});

app.set('trust proxy', 1);

const cspOrigins = appOrigins;

app.set('etag', 'strong');
app.use(compression());
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", ...cspOrigins],
      styleSrc: ["'self'", "'unsafe-inline'", ...cspOrigins],
      imgSrc: ["'self'", 'data:', 'blob:', 'https:', ...cspOrigins],
      fontSrc: ["'self'", 'https:', 'data:'],
      connectSrc: ["'self'", ...cspOrigins],
      frameSrc: ["'self'", 'https://checkout.flutterwave.com', ...cspOrigins],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      upgradeInsecureRequests: []
    }
  },
  referrerPolicy: { policy: 'no-referrer' },
  hsts: { maxAge: 31536000, includeSubDomains: true, preload: true }
}));
app.use(limiter);

import { securityHeaders } from './middleware/security';
app.use(securityHeaders);

const allowedOrigins = new Set(appOrigins);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (allowedOrigins.has(normalizeOrigin(origin) || '')) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));
app.use(express.json({
  limit: '10mb',
  verify: (req: any, _res, buf) => { req.rawBody = buf.toString(); }
}));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

const uploadsPath = path.join(__dirname, '../uploads');
app.use('/uploads', express.static(uploadsPath));

io.on('connection', (socket) => {
  log.info('User connected', { socketId: socket.id });

  socket.on('join-event', (eventId) => {
    socket.join(`event-${eventId}`);
  });

  socket.on('disconnect', () => {
    log.info('User disconnected', { socketId: socket.id });
  });
});

app.set('io', io);

app.get('/', (req, res) => {
  res.json({
    message: 'Evince Events API',
    status: 'running',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      auth: '/api/auth',
      events: '/api/events',
      tickets: '/api/tickets',
      payments: '/api/payments'
    }
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/free-events', freeEventRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/agency', agencyPaymentRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/payouts', payoutRoutes);
app.use('/api/cron', cronRoutes);
app.use('/api/monitoring', monitoringRoutes);
app.use('/api', checkoutRoutes);

app.get('/api/health', (req, res) => {
  db.query('SELECT 1')
    .then(() => res.json({ status: 'OK', database: 'connected', timestamp: new Date().toISOString() }))
    .catch(() => res.status(503).json({ status: 'DEGRADED', database: 'unavailable', timestamp: new Date().toISOString() }));
});

const autoUpdateEventStatuses = async () => {
  try {
    const affected = await db.rpc('auto_complete_events');
    if (affected > 0) {
      log.info(`Auto-completed ${affected} events`);
    }
  } catch (error) {
    log.error('Auto update event statuses error', { error: (error as any)?.message || error });
  }
};

const expireTicketReservations = async () => {
  try {
    await db.query(
      `WITH expired AS (
         UPDATE ticket_reservations SET status = 'expired', updated_at = NOW()
         WHERE status = 'active' AND expires_at <= NOW()
         RETURNING order_id
       )
       UPDATE orders SET status = 'cancelled', payment_status = 'failed', updated_at = NOW()
       WHERE id IN (SELECT order_id FROM expired) AND payment_status = 'pending'`,
    );
  } catch (error: any) {
    log.error('Ticket reservation cleanup failed', { error: error.message || error });
  }
};

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

(async () => {
  await verifyConnection();

  server.listen(PORT, () => {
    log.info(`✅ Server running on port ${PORT}`);

    setInterval(autoUpdateEventStatuses, 60 * 1000);
    autoUpdateEventStatuses();
    setInterval(expireTicketReservations, 60 * 1000);
    expireTicketReservations();

    try {
      cronJobService.startAll();
      log.info('✅ Cron jobs initialized successfully');
    } catch (error: any) {
      log.error('❌ Failed to start cron jobs', { error: error.message });
    }

    try {
      const monitoringJobService = new MonitoringJobService();
      monitoringJobService.startMonitoringJobs();
      log.info('✅ Monitoring jobs initialized successfully');
    } catch (error: any) {
      log.error('❌ Failed to start monitoring jobs', { error: error.message });
    }
  });
})();

process.on('SIGTERM', () => {
  log.info('SIGTERM signal received: closing HTTP server');
  cronJobService.stopAll();
  server.close(() => {
    log.info('HTTP server closed');
  });
});

process.on('SIGINT', () => {
  log.info('SIGINT signal received: closing HTTP server');
  cronJobService.stopAll();
  server.close(() => {
    log.info('HTTP server closed');
  });
});

export { io };
