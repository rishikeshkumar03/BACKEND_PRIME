import { Router } from 'express';
import { VehicleController } from '../controllers/vehicleController';
import { requireAdminAuth } from '../middleware/auth';

export const vehicleRouter = Router();

vehicleRouter.get('/', VehicleController.getVehicles);
vehicleRouter.post('/', requireAdminAuth, VehicleController.addVehicle);
vehicleRouter.patch('/:id/availability', requireAdminAuth, VehicleController.toggleAvailability);
vehicleRouter.delete('/:id', requireAdminAuth, VehicleController.deleteVehicle);
