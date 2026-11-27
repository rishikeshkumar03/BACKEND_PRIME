import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import { AuthUser } from '../models/types';

export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
}

export const requireAdminAuth = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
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
    const decoded = jwt.verify(token, config.jwtSecret) as AuthUser;

    // Verify phone belongs to authorized owners
    const isAuthorized = config.authorizedOwners.some(
      (owner) => owner.phone === decoded.phone
    );

    if (!isAuthorized) {
      res.status(403).json({
        success: false,
        message: 'Forbidden. Unauthorized owner account.',
      });
      return;
    }

    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({
      success: false,
      message: 'Session expired or invalid token. Please log in again.',
    });
  }
};
