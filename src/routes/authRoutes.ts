import { Router } from 'express';
import { AuthController } from '../controllers/authController';
import { loginRateLimiter } from '../middleware/rateLimiter';
import { requireAdminAuth } from '../middleware/auth';

export const authRouter = Router();

authRouter.post('/login', loginRateLimiter, AuthController.login);
authRouter.post('/logout', AuthController.logout);
authRouter.get('/me', requireAdminAuth, AuthController.getMe);
