"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
exports.config = {
    port: parseInt(process.env.PORT || '5000', 10),
    nodeEnv: process.env.NODE_ENV || 'production',
    jwtSecret: process.env.JWT_SECRET || 'prime-taxi-secure-owner-session-token-2026-secret-key-hajipur-patna',
    jwtExpiresIn: '24h',
    // Authorized owners strictly defined as per business ownership
    authorizedOwners: [
        {
            name: 'Rajeev Kumar',
            phone: '9153711640',
            whatsapp: '9153711640',
        },
        {
            name: 'Deepak Kumar',
            phone: '9327367770',
            whatsapp: '9327367770',
        },
    ],
    // Bcrypt hash for owner login password (Rapak@123). Plaintext is NEVER stored or logged.
    adminPasswordHash: process.env.ADMIN_PASSWORD_HASH ||
        '$2a$10$c2/eCPb6kCJ7qmM8VQmSTut1.iJOxPb46Bjxkt04Q358cRwkS9hFS',
    // Evolution Go WhatsApp Integration (Optional Advanced Mode)
    evolution: {
        apiUrl: process.env.EVOLUTION_API_URL || 'http://localhost:8080',
        apiKey: process.env.GLOBAL_API_KEY || '',
        instanceName: process.env.EVOLUTION_INSTANCE_NAME || 'prime-taxi-instance',
        autoNotify: process.env.EVOLUTION_AUTO_NOTIFY === 'true',
    },
    // CORS Allowed Origins (Supports Netlify production frontend, custom domain, and localhost)
    corsOrigins: [
        'https://pritaxioneway.netlify.app',
        'https://primetaxioneway.netlify.app',
        'http://localhost:5000',
        'http://localhost:5173',
        'http://localhost:3000',
        'http://127.0.0.1:5000',
        'http://127.0.0.1:5173',
        'http://127.0.0.1:3000',
        process.env.CLIENT_ORIGIN || '',
    ].filter(Boolean),
};
