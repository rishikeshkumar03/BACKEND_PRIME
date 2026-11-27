import { Router } from 'express';
import { authRouter } from './authRoutes';
import { bookingRouter } from './bookingRoutes';
import { vehicleRouter } from './vehicleRoutes';
import { configRouter } from './configRoutes';

export const apiRouter = Router();

apiRouter.use('/admin', authRouter);
apiRouter.use('/bookings', bookingRouter);
apiRouter.use('/vehicles', vehicleRouter);
apiRouter.use('/config', configRouter);
