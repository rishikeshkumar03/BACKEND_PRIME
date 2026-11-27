"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireAdminAuth = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const config_1 = require("../config");
const requireAdminAuth = (req, res, next) => {
    const cookieToken = req.cookies?.admin_token;
    const headerToken = req.headers.authorization?.startsWith('Bearer ')
        ? req.headers.authorization.substring(7)
        : null;
    const token = cookieToken || headerToken;
    if (!token) {
        res.status(401).json({
            success: false,
            message: 'Access denied. Authorized owner login required.',
        });
        return;
    }
    try {
        const decoded = jsonwebtoken_1.default.verify(token, config_1.config.jwtSecret);
        // Verify phone belongs to authorized owners
        const isAuthorized = config_1.config.authorizedOwners.some((owner) => owner.phone === decoded.phone);
        if (!isAuthorized) {
            res.status(403).json({
                success: false,
                message: 'Forbidden. Unauthorized owner account.',
            });
            return;
        }
        req.user = decoded;
        next();
    }
    catch (err) {
        res.status(401).json({
            success: false,
            message: 'Session expired or invalid token. Please log in again.',
        });
    }
};
exports.requireAdminAuth = requireAdminAuth;
