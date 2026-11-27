import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import { db } from '../models/db';
import { normalizePhone } from '../utils/whatsapp';

export class AuthController {
  /**
   * POST /api/admin/login
   * Authorized Owner Login (Mobile Number + Password)
   */
  public static async login(req: Request, res: Response): Promise<void> {
    const { mobileNumber, password } = req.body;

    if (!mobileNumber || !password || typeof mobileNumber !== 'string' || typeof password !== 'string') {
      res.status(400).json({
        success: false,
        message: 'Invalid mobile number or password.',
      });
      return;
    }

    const cleanedPhone = normalizePhone(mobileNumber);

    // Verify against authorized owners
    const matchedOwner = config.authorizedOwners.find(
      (owner) => owner.phone === cleanedPhone
    );

    if (!matchedOwner) {
      db.addAuditLog({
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
    const passwordValid = await bcrypt.compare(password, config.adminPasswordHash);

    if (!passwordValid) {
      db.addAuditLog({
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
    const token = jwt.sign(
      {
        name: matchedOwner.name,
        phone: matchedOwner.phone,
      },
      config.jwtSecret,
      { expiresIn: 86400 }
    );

    // Set secure cookie
    res.cookie('admin_token', token, {
      httpOnly: true,
      secure: config.nodeEnv === 'production',
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000,
    });

    db.addAuditLog({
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
  public static logout(_req: Request, res: Response): void {
    res.clearCookie('admin_token');
    res.json({
      success: true,
      message: 'Logged out successfully.',
    });
  }

  /**
   * GET /api/admin/me
   */
  public static getMe(req: any, res: Response): void {
    res.json({
      success: true,
      user: req.user,
    });
  }
}
