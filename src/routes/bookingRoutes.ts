import { Router } from 'express';
import { BookingController } from '../controllers/bookingController';
import { bookingRateLimiter } from '../middleware/rateLimiter';
import { requireAdminAuth } from '../middleware/auth';

export const bookingRouter = Router();

bookingRouter.post('/', bookingRateLimiter, BookingController.createBooking);
bookingRouter.get('/', requireAdminAuth, BookingController.getBookings);
bookingRouter.patch('/:id/status', requireAdminAuth, BookingController.updateBookingStatus);
