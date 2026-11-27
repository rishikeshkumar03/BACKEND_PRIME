import { Router } from 'express';
import { ConfigController } from '../controllers/configController';
import { requireAdminAuth } from '../middleware/auth';

export const configRouter = Router();

configRouter.get('/owners', ConfigController.getOwnersConfig);
configRouter.put('/owners', requireAdminAuth, ConfigController.updateOwnersConfig);
configRouter.get('/evolution', requireAdminAuth, ConfigController.getEvolutionConfig);
configRouter.put('/evolution', requireAdminAuth, ConfigController.updateEvolutionConfig);
configRouter.post('/evolution-test', requireAdminAuth, ConfigController.testEvolutionNotification);
configRouter.get('/audit-logs', requireAdminAuth, ConfigController.getAuditLogs);
