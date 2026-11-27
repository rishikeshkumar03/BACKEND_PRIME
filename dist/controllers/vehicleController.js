"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VehicleController = void 0;
const uuid_1 = require("uuid");
const db_1 = require("../models/db");
class VehicleController {
    /**
     * GET /api/vehicles
     * Public list of vehicles
     */
    static getVehicles(req, res) {
        const { category, availableOnly } = req.query;
        let vehicles = db_1.db.getVehicles();
        if (category && typeof category === 'string' && category !== 'ALL') {
            vehicles = vehicles.filter((v) => v.category === category.toUpperCase());
        }
        if (availableOnly === 'true') {
            vehicles = vehicles.filter((v) => v.isAvailable);
        }
        res.json({
            success: true,
            total: vehicles.length,
            vehicles,
        });
    }
    /**
     * POST /api/vehicles
     * Admin only: Add vehicle
     */
    static addVehicle(req, res) {
        const { name, category, image, seats, luggage, transmission, fuel, ac, features, isAvailable, } = req.body;
        if (!name || !category) {
            res.status(400).json({
                success: false,
                message: 'Vehicle name and category are required.',
            });
            return;
        }
        const validCategories = ['SUV', 'SEDAN', 'MINI'];
        if (!validCategories.includes(category.toUpperCase())) {
            res.status(400).json({
                success: false,
                message: 'Category must be SUV, SEDAN, or MINI.',
            });
            return;
        }
        const newVehicle = {
            id: `veh-${(0, uuid_1.v4)().substring(0, 8)}`,
            name: name.trim(),
            category: category.toUpperCase(),
            image: image || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=900&q=80',
            seats: parseInt(seats || '5', 10),
            luggage: parseInt(luggage || '2', 10),
            transmission: transmission === 'Automatic' ? 'Automatic' : 'Manual',
            fuel: fuel || 'Petrol',
            ac: ac !== false,
            features: Array.isArray(features) ? features : ['Air Conditioning', 'Comfortable Seats'],
            isAvailable: isAvailable !== false,
            orderIndex: db_1.db.getVehicles().length + 1,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        db_1.db.addVehicle(newVehicle);
        const user = req.user;
        db_1.db.addAuditLog({
            ownerName: user?.name || 'Owner',
            ownerPhone: user?.phone || '0000000000',
            action: 'VEHICLE_CREATED',
            details: `Added new vehicle "${newVehicle.name}" to category ${newVehicle.category}.`,
            ip: req.ip || req.socket.remoteAddress || 'unknown',
        });
        res.status(201).json({
            success: true,
            message: 'Vehicle added successfully.',
            vehicle: newVehicle,
        });
    }
    /**
     * PATCH /api/vehicles/:id/availability
     * Admin only: Toggle availability
     */
    static toggleAvailability(req, res) {
        const { id } = req.params;
        const { isAvailable } = req.body;
        const updated = db_1.db.updateVehicle(id, { isAvailable: Boolean(isAvailable) });
        if (!updated) {
            res.status(404).json({
                success: false,
                message: 'Vehicle not found.',
            });
            return;
        }
        const user = req.user;
        db_1.db.addAuditLog({
            ownerName: user?.name || 'Owner',
            ownerPhone: user?.phone || '0000000000',
            action: 'VEHICLE_AVAILABILITY_CHANGED',
            details: `Changed "${updated.name}" availability to ${updated.isAvailable ? 'AVAILABLE' : 'UNAVAILABLE'}.`,
            ip: req.ip || req.socket.remoteAddress || 'unknown',
        });
        res.json({
            success: true,
            message: `Vehicle availability set to ${updated.isAvailable}.`,
            vehicle: updated,
        });
    }
    /**
     * DELETE /api/vehicles/:id
     * Admin only: Delete vehicle
     */
    static deleteVehicle(req, res) {
        const { id } = req.params;
        const vehicle = db_1.db.getVehicleById(id);
        if (!vehicle) {
            res.status(404).json({
                success: false,
                message: 'Vehicle not found.',
            });
            return;
        }
        const deleted = db_1.db.deleteVehicle(id);
        if (deleted) {
            const user = req.user;
            db_1.db.addAuditLog({
                ownerName: user?.name || 'Owner',
                ownerPhone: user?.phone || '0000000000',
                action: 'VEHICLE_DELETED',
                details: `Deleted vehicle "${vehicle.name}".`,
                ip: req.ip || req.socket.remoteAddress || 'unknown',
            });
            res.json({
                success: true,
                message: 'Vehicle deleted successfully.',
            });
        }
        else {
            res.status(500).json({
                success: false,
                message: 'Failed to delete vehicle.',
            });
        }
    }
}
exports.VehicleController = VehicleController;
