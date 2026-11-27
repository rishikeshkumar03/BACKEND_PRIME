"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BookingController = void 0;
const uuid_1 = require("uuid");
const db_1 = require("../models/db");
const whatsapp_1 = require("../utils/whatsapp");
const evolutionService_1 = require("../services/evolutionService");
class BookingController {
    /**
     * POST /api/bookings
     * Public booking submission with dual-owner WhatsApp links
     */
    static async createBooking(req, res) {
        try {
            const { customerName, mobileNumber, whatsappNumber, email, serviceType, vehicleCategory, preferredVehicle, pickupLocation, dropLocation, viaLocations, journeyDate, pickupTime, passengers, tripType, returnDate, additionalRequirements, estimatedDistance, estimatedDuration, } = req.body;
            if (!customerName || !mobileNumber || !pickupLocation || !dropLocation || !journeyDate || !pickupTime) {
                res.status(400).json({
                    success: false,
                    message: 'Please fill in all required booking fields.',
                });
                return;
            }
            const cleanMobile = (0, whatsapp_1.normalizePhone)(mobileNumber);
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
            const newBooking = {
                id: (0, uuid_1.v4)(),
                referenceId,
                customerName: customerName.trim(),
                mobileNumber: cleanMobile,
                whatsappNumber: (whatsappNumber || cleanMobile).replace(/\D/g, '').slice(-10),
                email: email ? email.trim() : undefined,
                serviceType: (serviceType || 'outstation'),
                vehicleCategory: (vehicleCategory || 'SEDAN'),
                preferredVehicle: preferredVehicle || undefined,
                pickupLocation: pickupLocation.trim(),
                dropLocation: dropLocation.trim(),
                viaLocations: Array.isArray(viaLocations) ? viaLocations.filter(Boolean) : [],
                journeyDate,
                pickupTime,
                passengers: parseInt(passengers || '1', 10),
                tripType: (tripType || 'one-way'),
                returnDate: tripType === 'round-trip' ? returnDate : undefined,
                additionalRequirements: additionalRequirements ? additionalRequirements.trim() : undefined,
                estimatedDistance,
                estimatedDuration,
                status: 'new',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            };
            // Save to database
            db_1.db.addBooking(newBooking);
            // Generate WhatsApp formatted text & URLs for both owners
            const messageText = (0, whatsapp_1.formatBookingMessage)(newBooking);
            const ownerConfig = db_1.db.getOwnerConfig();
            const whatsappUrls = (0, whatsapp_1.generateOwnerWhatsAppUrls)(messageText, ownerConfig);
            // Optional Evolution Go automatic dispatch
            let evolutionResult = { attempted: false };
            try {
                evolutionResult = await evolutionService_1.EvolutionService.notifyBothOwners(messageText);
                if (evolutionResult.attempted) {
                    db_1.db.updateBooking(newBooking.id, {
                        notificationStatus: {
                            evolutionAttempted: true,
                            evolutionSuccess: evolutionResult.success,
                            sentTo: evolutionResult.sentTo,
                            error: evolutionResult.errors.join('; '),
                        },
                    });
                }
            }
            catch (e) {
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
        }
        catch (error) {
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
    static getBookings(req, res) {
        const { status, search } = req.query;
        let bookings = db_1.db.getBookings();
        if (status && status !== 'all') {
            bookings = bookings.filter((b) => b.status === status);
        }
        if (search && typeof search === 'string') {
            const q = search.toLowerCase();
            bookings = bookings.filter((b) => b.customerName.toLowerCase().includes(q) ||
                b.mobileNumber.includes(q) ||
                b.referenceId.toLowerCase().includes(q) ||
                b.pickupLocation.toLowerCase().includes(q) ||
                b.dropLocation.toLowerCase().includes(q));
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
    static updateBookingStatus(req, res) {
        const { id } = req.params;
        const { status, adminNotes } = req.body;
        const validStatuses = ['new', 'pending', 'confirmed', 'cancelled'];
        if (!status || !validStatuses.includes(status)) {
            res.status(400).json({
                success: false,
                message: 'Invalid booking status.',
            });
            return;
        }
        const updated = db_1.db.updateBooking(id, {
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
        db_1.db.addAuditLog({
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
exports.BookingController = BookingController;
