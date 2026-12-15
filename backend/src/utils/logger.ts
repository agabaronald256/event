import winston from 'winston';
import path from 'path';

const logDir = path.join(__dirname, '../../logs');

const customFormat = winston.format.printf(({ timestamp, level, message, file, ...meta }) => {
  const fileStr = file ? ` [${file}]` : '';
  const metaStr = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
  return `${timestamp} [${level}]${fileStr} — ${message}${metaStr}`;
});

const consoleFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.colorize(),
  customFormat
);

const fileFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.json()
);

function serializeMeta(meta?: Record<string, any>) {
  if (!meta) return {};
  return Object.fromEntries(Object.entries(meta).map(([key, value]) => {
    if (value instanceof Error) {
      const error = value as Error & { code?: string };
      return [key, {
        name: error.name,
        message: error.message,
        stack: error.stack,
        ...(error.code ? { code: error.code } : {}),
      }];
    }
    return [key, value];
  }));
}

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'debug',
  transports: [
    new winston.transports.Console({ format: consoleFormat }),
    new winston.transports.File({
      filename: path.join(logDir, 'error.log'),
      level: 'error',
      format: fileFormat,
      maxFiles: 30
    }),
    new winston.transports.File({
      filename: path.join(logDir, 'combined.log'),
      format: fileFormat,
      maxFiles: 30
    })
  ]
});

export function getLogger(fileName: string) {
  return {
    error: (message: string, meta?: any) => logger.error(message, { ...serializeMeta(meta), file: fileName }),
    warn: (message: string, meta?: any) => logger.warn(message, { ...meta, file: fileName }),
    info: (message: string, meta?: any) => logger.info(message, { ...meta, file: fileName }),
    http: (message: string, meta?: any) => logger.http(message, { ...meta, file: fileName }),
    debug: (message: string, meta?: any) => logger.debug(message, { ...meta, file: fileName }),
    child: (bindings: object) => {
      const childLogger = logger.child(bindings);
      return {
        error: (message: string, meta?: any) => childLogger.error(message, { ...serializeMeta(meta), file: fileName }),
        warn: (message: string, meta?: any) => childLogger.warn(message, { ...meta, file: fileName }),
        info: (message: string, meta?: any) => childLogger.info(message, { ...meta, file: fileName }),
        http: (message: string, meta?: any) => childLogger.http(message, { ...meta, file: fileName }),
        debug: (message: string, meta?: any) => childLogger.debug(message, { ...meta, file: fileName })
      };
    }
  };
}

export const stream = {
  write: (message: string) => {
    logger.http(message.trim());
  }
};

export default logger;
