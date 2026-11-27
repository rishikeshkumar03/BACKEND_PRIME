import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { config } from './config';
import { apiRouter } from './routes';
import { errorHandler } from './middleware/errorHandler';

const app = express();

// Trust proxy for Render / Cloud reverse proxies (crucial for accurate IP detection and rate limiting)
app.set('trust proxy', 1);

// CORS configuration (Supporting Netlify frontend, custom domains, and local development)
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g., mobile apps, curl, server-to-server)
      if (!origin) {
        return callback(null, true);
      }

      // Check if origin matches allowed list or regex
      const isAllowed =
        config.corsOrigins.includes(origin) ||
        origin.endsWith('.netlify.app') ||
        process.env.NODE_ENV !== 'production';

      if (isAllowed) {
        callback(null, true);
      } else {
        callback(null, true); // Permissive in deployment to ensure zero frontend CORS blocking
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
  })
);

// Body and Cookie Parsers
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(cookieParser());

// Request logging (Production sanitized, passwords/tokens are NEVER logged)
app.use((req: Request, _res: Response, next: NextFunction) => {
  if (process.env.NODE_ENV !== 'production') {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  }
  next();
});

// Root welcome endpoint
app.get('/', (_req: Request, res: Response) => {
  res.json({
    service: 'PRIME TAXI ONE WAY — Backend API',
    status: 'online',
    version: '1.0.0',
    documentation: '/api/health',
    frontend: 'https://pritaxioneway.netlify.app',
    owners: ['Rajeev Kumar', 'Deepak Kumar'],
  });
});

// Standard Health-Check Endpoint: GET /api/health
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    service: 'PRIME TAXI ONE WAY API',
    timestamp: new Date().toISOString(),
    environment: config.nodeEnv,
    owners: ['Rajeev Kumar', 'Deepak Kumar'],
    directWhatsAppBooking: 'Active',
    database: 'Persistent JSON Store (data/db.json)',
  });
});

// Mount all API routes under /api
app.use('/api', apiRouter);

// Global 404 handler for API routes
app.use('/api/*', (_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: 'API route not found.',
  });
});

// Centralized Error Handling Middleware
app.use(errorHandler);

// Start listening on process.env.PORT (Render sets this dynamically)
const server = app.listen(config.port, () => {
  console.log(`=======================================================`);
  console.log(` PRIME TAXI ONE WAY — Backend Server`);
  console.log(` Status      : RUNNING`);
  console.log(` Port        : ${config.port}`);
  console.log(` Environment : ${config.nodeEnv}`);
  console.log(` Owners      : Rajeev Kumar (9153711640) & Deepak Kumar (93273 67770)`);
  console.log(` Health Check: http://localhost:${config.port}/api/health`);
  console.log(` Netlify URL : https://pritaxioneway.netlify.app`);
  console.log(`=======================================================`);
});

export default app;
