import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../models/db';
import { Booking, BookingStatus, ServiceType, VehicleCategory, TripType } from '../models/types';
import { AuthenticatedRequest } from '../middleware/auth';
import { formatBookingMessage, generateOwnerWhatsAppUrls, normalizePhone } from '../utils/whatsapp';
import { EvolutionService } from '../services/evolutionService';

export class BookingController {
  /**
   * POST /api/bookings
   * Public booking submission with dual-owner WhatsApp links
   */
  public static async createBooking(req: Request, res: Response): Promise<void> {
    try {
      const {
        customerName,
        mobileNumber,
        whatsappNumber,
        email,
        serviceType,
        vehicleCategory,
        preferredVehicle,
        pickupLocation,
        dropLocation,
        viaLocations,
        journeyDate,
        pickupTime,
        passengers,
        tripType,
        returnDate,
        additionalRequirements,
        estimatedDistance,
        estimatedDuration,
      } = req.body;

      if (!customerName || !mobileNumber || !pickupLocation || !dropLocation || !journeyDate || !pickupTime) {
        res.status(400).json({
          success: false,
          message: 'Please fill in all required booking fields.',
        });
        return;
      }

      const cleanMobile = normalizePhone(mobileNumber);
      if (cleanMobile.length < 10) {
        res.status(400).json({
          success: false,
          message: 'Please enter a valid 10-digit mobile number.',
        });
        return;
      }

      const year = new Date().getFullYear();
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      const referenceId = `PTOW-${year}-${randomSuffix}`;

      const newBooking: Booking = {
        id: uuidv4(),
        referenceId,
        customerName: customerName.trim(),
        mobileNumber: cleanMobile,
        whatsappNumber: (whatsappNumber || cleanMobile).replace(/\D/g, '').slice(-10),
        email: email ? email.trim() : undefined,
        serviceType: (serviceType || 'outstation') as ServiceType,
        vehicleCategory: (vehicleCategory || 'SEDAN') as VehicleCategory,
        preferredVehicle: preferredVehicle || undefined,
        pickupLocation: pickupLocation.trim(),
        dropLocation: dropLocation.trim(),
        viaLocations: Array.isArray(viaLocations) ? viaLocations.filter(Boolean) : [],
        journeyDate,
        pickupTime,
        passengers: parseInt(passengers || '1', 10),
        tripType: (tripType || 'one-way') as TripType,
        returnDate: tripType === 'round-trip' ? returnDate : undefined,
        additionalRequirements: additionalRequirements ? additionalRequirements.trim() : undefined,
        estimatedDistance,
        estimatedDuration,
        status: 'new',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // Save to database
      db.addBooking(newBooking);

      // Generate WhatsApp formatted text & URLs for both owners
      const messageText = formatBookingMessage(newBooking);
      const ownerConfig = db.getOwnerConfig();
      const whatsappUrls = generateOwnerWhatsAppUrls(messageText, ownerConfig);

      // Optional Evolution Go automatic dispatch
      let evolutionResult: any = { attempted: false };
      try {
        evolutionResult = await EvolutionService.notifyBothOwners(messageText);
        if (evolutionResult.attempted) {
          db.updateBooking(newBooking.id, {
            notificationStatus: {
              evolutionAttempted: true,
              evolutionSuccess: evolutionResult.success,
              sentTo: evolutionResult.sentTo,
              error: evolutionResult.errors.join('; '),
            },
          });
        }
      } catch (e: any) {
        console.warn('[Booking] Evolution notification warning:', e.message);
      }

      res.status(201).json({
        success: true,
        message: 'Booking enquiry registered successfully.',
        booking: newBooking,
        whatsappMessage: messageText,
        whatsappUrls,
        evolutionResult,
      });
    } catch (error: any) {
      console.error('[BookingController] createBooking error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error while processing booking.',
      });
    }
  }

  /**
   * GET /api/bookings
   * Admin only: List all bookings with filtering & search
   */
  public static getBookings(req: AuthenticatedRequest, res: Response): void {
    const { status, search } = req.query;
    let bookings = db.getBookings();

    if (status && status !== 'all') {
      bookings = bookings.filter((b) => b.status === status);
    }

    if (search && typeof search === 'string') {
      const q = search.toLowerCase();
      bookings = bookings.filter(
        (b) =>
          b.customerName.toLowerCase().includes(q) ||
          b.mobileNumber.includes(q) ||
          b.referenceId.toLowerCase().includes(q) ||
          b.pickupLocation.toLowerCase().includes(q) ||
          b.dropLocation.toLowerCase().includes(q)
      );
    }

    res.json({
      success: true,
      total: bookings.length,
      bookings,
    });
  }

  /**
   * PATCH /api/bookings/:id/status
   * Admin only: Update booking status
   */
  public static updateBookingStatus(req: AuthenticatedRequest, res: Response): void {
    const { id } = req.params;
    const { status, adminNotes } = req.body;
    const validStatuses: BookingStatus[] = ['new', 'pending', 'confirmed', 'cancelled'];

    if (!status || !validStatuses.includes(status)) {
      res.status(400).json({
        success: false,
        message: 'Invalid booking status.',
      });
      return;
    }

    const updated = db.updateBooking(id, {
      status,
      ...(adminNotes !== undefined ? { adminNotes } : {}),
    });

    if (!updated) {
      res.status(404).json({
        success: false,
        message: 'Booking not found.',
      });
      return;
    }

    const user = req.user;
    db.addAuditLog({
      ownerName: user?.name || 'Owner',
      ownerPhone: user?.phone || '0000000000',
      action: 'BOOKING_STATUS_UPDATED',
      details: `Updated booking ${updated.referenceId} status to "${status}".`,
      ip: req.ip || req.socket.remoteAddress || 'unknown',
    });

    res.json({
      success: true,
      message: 'Booking status updated successfully.',
      booking: updated,
    });
  }
}
