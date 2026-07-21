import { setServers } from 'node:dns';
setServers(['1.1.1.1', '8.8.8.8']);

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

const app = express();
app.disable('x-powered-by');
app.use(requestId());
app.use(morgan(':method :url :status :response-time ms', { stream }));
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: [
      'http://localhost:3000',
      'http://localhost:3001',
      process.env.FRONTEND_URL || '',
      'https://evince-event.vercel.app'
    ].filter(Boolean),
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

const cspOrigins = [
  'http://localhost:3000',
  'http://localhost:3001',
  process.env.FRONTEND_URL || '',
  'https://evince-event.vercel.app'
].filter(Boolean);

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

const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:3001',
  process.env.FRONTEND_URL,
  'https://evince-event.vercel.app'
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (allowedOrigins.some(allowed => allowed && origin.startsWith(allowed))) {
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
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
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

app.get('/api/debug/events', async (req, res) => {
  try {
    const events = await db.find('events', {}, {
      select: '*, organizer:organizer_id(first_name, last_name, email)',
      sort: { column: 'created_at', ascending: false }
    });
    res.json({
      success: true,
      count: events.length,
      events: events.map((e: any) => ({
        id: e.id,
        title: e.title,
        status: e.status,
        organizer: e.organizer,
        createdAt: e.created_at
      }))
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

const { uploadEventImages } = require('./middleware/upload');
app.post('/api/test-upload', uploadEventImages, (req, res) => {
  log.info('Test upload', { body: req.body, files: req.files });
  res.json({
    success: true,
    body: req.body,
    files: req.files,
    message: 'Upload test successful'
  });
});

app.get('/api/test-event', async (req, res) => {
  try {
    const testUser = await db.findOne('users', { role: 'agency' });
    if (!testUser) {
      return res.status(400).json({ message: 'No agency user found for testing' });
    }

    const testEvent = {
      title: 'Test Event',
      description: 'This is a test event',
      category: 'music' as const,
      event_type: 'physical' as const,
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      time: '18:00',
      location: {
        venue: 'Test Venue',
        address: 'Test Address',
        city: 'Kampala',
        state: 'Kampala'
      },
      organizer_id: testUser.id,
      featured_image: '/uploads/images-1752566477420-408178480.png',
      images: [],
      ticket_types: [{
        name: 'General',
        price: 50000,
        quantity: 100,
        sold: 0,
        available: 100,
        currency: 'UGX',
        isActive: true
      }],
      status: 'draft' as const,
      visibility: 'public' as const,
      is_approved: false,
      tags: [],
      total_tickets: 100,
      sold_tickets: 0,
      revenue: 0,
      featured: false,
      analytics: { views: 0, uniqueViews: 0, totalTicketsSold: 0, revenue: 0 },
      audit_log: []
    };

    const event = await db.create('events', testEvent);
    log.info('Test event created', { eventId: event?.id });

    res.json({
      success: true,
      message: 'Test event created successfully',
      eventId: event?.id
    });
  } catch (error: any) {
    log.error('Test event creation error', { error: error.message });
    res.status(500).json({
      success: false,
      error: error.message,
      details: error
    });
  }
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

(async () => {
  await verifyConnection();

  server.listen(PORT, () => {
    log.info(`✅ Server running on port ${PORT}`);

    setInterval(autoUpdateEventStatuses, 60 * 1000);
    autoUpdateEventStatuses();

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
