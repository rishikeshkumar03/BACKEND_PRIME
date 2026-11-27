"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizePhone = normalizePhone;
exports.formatBookingMessage = formatBookingMessage;
exports.generateOwnerWhatsAppUrls = generateOwnerWhatsAppUrls;
const evolutionService_1 = require("../services/evolutionService");
function normalizePhone(input) {
    const digits = (input || '').replace(/\D/g, '');
    if (digits.length > 10 && digits.startsWith('91')) {
        return digits.slice(-10);
    }
    return digits.slice(-10);
}
function formatBookingMessage(booking) {
    const serviceLabels = {
        local: 'Local Travel',
        outstation: 'Outstation Travel',
        rental: 'Vehicle Rental',
    };
    const lines = [
        'Hello PRIME TAXI ONE WAY,',
        '',
        'I would like to book a vehicle.',
        '',
        'BOOKING DETAILS',
        `Booking Ref: ${booking.referenceId}`,
        `Customer Name: ${booking.customerName}`,
        `Mobile Number: ${booking.mobileNumber}`,
        `Service: ${serviceLabels[booking.serviceType] || booking.serviceType}`,
        `Vehicle Category: ${booking.vehicleCategory}`,
        `Pickup Location: ${booking.pickupLocation}`,
        `Destination: ${booking.dropLocation}`,
        `Via: ${booking.viaLocations && booking.viaLocations.length ? booking.viaLocations.join(', ') : 'Direct Route'}`,
        `Journey Date: ${booking.journeyDate}`,
        `Pickup Time: ${booking.pickupTime}`,
        `Passengers: ${booking.passengers}`,
        `Trip Type: ${booking.tripType === 'round-trip' ? 'Round-trip' : 'One-way'}`,
        `Return Date: ${booking.returnDate || 'N/A'}`,
        `Additional Requirements: ${booking.additionalRequirements || 'None'}`,
        '',
        'Please confirm vehicle availability and quotation.',
        '',
        'Thank you.',
    ];
    return lines.join('\n');
}
function generateOwnerWhatsAppUrls(messageText, ownerConfig) {
    const encoded = encodeURIComponent(messageText);
    const owner1Formatted = evolutionService_1.EvolutionService.formatPhoneNumber(ownerConfig.owner1Whatsapp || ownerConfig.owner1Phone);
    const owner2Formatted = evolutionService_1.EvolutionService.formatPhoneNumber(owner2PhoneFormatted(ownerConfig.owner2Whatsapp || ownerConfig.owner2Phone));
    return {
        owner1: `https://wa.me/${owner1Formatted}?text=${encoded}`,
        owner2: `https://wa.me/${owner2Formatted}?text=${encoded}`,
        owner1Name: ownerConfig.owner1Name,
        owner2Name: ownerConfig.owner2Name,
        owner1Phone: ownerConfig.owner1Phone,
        owner2Phone: ownerConfig.owner2Phone,
    };
}
function owner2PhoneFormatted(phone) {
    return evolutionService_1.EvolutionService.formatPhoneNumber(phone);
}
