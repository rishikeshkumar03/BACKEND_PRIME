"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const config_1 = require("../config");
const db_1 = require("../models/db");
const whatsapp_1 = require("../utils/whatsapp");
class AuthController {
    /**
     * POST /api/admin/login
     * Authorized Owner Login (Mobile Number + Password)
     */
    static async login(req, res) {
        const { mobileNumber, password } = req.body;
        if (!mobileNumber || !password || typeof mobileNumber !== 'string' || typeof password !== 'string') {
            res.status(400).json({
                success: false,
                message: 'Invalid mobile number or password.',
            });
            return;
        }
        const cleanedPhone = (0, whatsapp_1.normalizePhone)(mobileNumber);
        // Verify against authorized owners
        const matchedOwner = config_1.config.authorizedOwners.find((owner) => owner.phone === cleanedPhone);
        if (!matchedOwner) {
            db_1.db.addAuditLog({
                ownerName: 'Unauthorized Attempt',
                ownerPhone: cleanedPhone,
                action: 'LOGIN_FAILED',
                details: 'Failed login attempt with unauthorized phone number.',
                ip: req.ip || req.socket.remoteAddress || 'unknown',
            });
            res.status(401).json({
                success: false,
                message: 'Invalid mobile number or password.',
            });
            return;
        }
        // Verify bcrypt password
        const passwordValid = await bcryptjs_1.default.compare(password, config_1.config.adminPasswordHash);
        if (!passwordValid) {
            db_1.db.addAuditLog({
                ownerName: matchedOwner.name,
                ownerPhone: matchedOwner.phone,
                action: 'LOGIN_FAILED',
                details: 'Failed login attempt with incorrect password.',
                ip: req.ip || req.socket.remoteAddress || 'unknown',
            });
            res.status(401).json({
                success: false,
                message: 'Invalid mobile number or password.',
            });
            return;
        }
        // Generate JWT token (24 hour expiry)
        const token = jsonwebtoken_1.default.sign({
            name: matchedOwner.name,
            phone: matchedOwner.phone,
        }, config_1.config.jwtSecret, { expiresIn: 86400 });
        // Set secure cookie
        res.cookie('admin_token', token, {
            httpOnly: true,
            secure: config_1.config.nodeEnv === 'production',
            sameSite: 'lax',
            maxAge: 24 * 60 * 60 * 1000,
        });
        db_1.db.addAuditLog({
            ownerName: matchedOwner.name,
            ownerPhone: matchedOwner.phone,
            action: 'LOGIN_SUCCESS',
            details: 'Owner logged in successfully.',
            ip: req.ip || req.socket.remoteAddress || 'unknown',
        });
        res.json({
            success: true,
            message: `Welcome back, ${matchedOwner.name}`,
            token,
            owner: {
                name: matchedOwner.name,
                phone: matchedOwner.phone,
            },
        });
    }
    /**
     * POST /api/admin/logout
     */
    static logout(_req, res) {
        res.clearCookie('admin_token');
        res.json({
            success: true,
            message: 'Logged out successfully.',
        });
    }
    /**
     * GET /api/admin/me
     */
    static getMe(req, res) {
        res.json({
            success: true,
            user: req.user,
        });
    }
}
exports.AuthController = AuthController;
