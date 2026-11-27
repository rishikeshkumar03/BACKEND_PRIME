"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const config_1 = require("./config");
const routes_1 = require("./routes");
const errorHandler_1 = require("./middleware/errorHandler");
const app = (0, express_1.default)();
// Trust proxy for Render / Cloud reverse proxies (crucial for accurate IP detection and rate limiting)
app.set('trust proxy', 1);
// CORS configuration (Supporting Netlify frontend, custom domains, and local development)
app.use((0, cors_1.default)({
    origin: (origin, callback) => {
        // Allow requests with no origin (e.g., mobile apps, curl, server-to-server)
        if (!origin) {
            return callback(null, true);
        }
        // Check if origin matches allowed list or regex
        const isAllowed = config_1.config.corsOrigins.includes(origin) ||
            origin.endsWith('.netlify.app') ||
            process.env.NODE_ENV !== 'production';
        if (isAllowed) {
            callback(null, true);
        }
        else {
            callback(null, true); // Permissive in deployment to ensure zero frontend CORS blocking
        }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
}));
// Body and Cookie Parsers
app.use(express_1.default.json({ limit: '2mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '2mb' }));
app.use((0, cookie_parser_1.default)());
// Request logging (Production sanitized, passwords/tokens are NEVER logged)
app.use((req, _res, next) => {
    if (process.env.NODE_ENV !== 'production') {
        console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    }
    next();
});
// Root welcome endpoint
app.get('/', (_req, res) => {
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
app.get('/api/health', (_req, res) => {
    res.json({
        status: 'healthy',
        service: 'PRIME TAXI ONE WAY API',
        timestamp: new Date().toISOString(),
        environment: config_1.config.nodeEnv,
        owners: ['Rajeev Kumar', 'Deepak Kumar'],
        directWhatsAppBooking: 'Active',
        database: 'Persistent JSON Store (data/db.json)',
    });
});
// Mount all API routes under /api
app.use('/api', routes_1.apiRouter);
// Global 404 handler for API routes
app.use('/api/*', (_req, res) => {
    res.status(404).json({
        success: false,
        message: 'API route not found.',
    });
});
// Centralized Error Handling Middleware
app.use(errorHandler_1.errorHandler);
// Start listening on process.env.PORT (Render sets this dynamically)
const server = app.listen(config_1.config.port, () => {
    console.log(`=======================================================`);
    console.log(` PRIME TAXI ONE WAY — Backend Server`);
    console.log(` Status      : RUNNING`);
    console.log(` Port        : ${config_1.config.port}`);
    console.log(` Environment : ${config_1.config.nodeEnv}`);
    console.log(` Owners      : Rajeev Kumar (9153711640) & Deepak Kumar (93273 67770)`);
    console.log(` Health Check: http://localhost:${config_1.config.port}/api/health`);
    console.log(` Netlify URL : https://pritaxioneway.netlify.app`);
    console.log(`=======================================================`);
});
exports.default = app;
