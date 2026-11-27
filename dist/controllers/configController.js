"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConfigController = void 0;
const db_1 = require("../models/db");
const evolutionService_1 = require("../services/evolutionService");
class ConfigController {
    /**
     * GET /api/config/owners
     * Public: Retrieve current owner contact configuration
     */
    static getOwnersConfig(_req, res) {
        const config = db_1.db.getOwnerConfig();
        res.json({
            success: true,
            owners: config,
        });
    }
    /**
     * PUT /api/config/owners
     * Admin only: Update owner phone numbers
     */
    static updateOwnersConfig(req, res) {
        const updates = req.body;
        const updated = db_1.db.updateOwnerConfig(updates);
        const user = req.user;
        db_1.db.addAuditLog({
            ownerName: user?.name || 'Owner',
            ownerPhone: user?.phone || '0000000000',
            action: 'OWNER_CONTACTS_UPDATED',
            details: 'Updated owner phone/WhatsApp configuration.',
            ip: req.ip || req.socket.remoteAddress || 'unknown',
        });
        res.json({
            success: true,
            message: 'Owner configuration updated successfully.',
            owners: updated,
        });
    }
    /**
     * GET /api/config/evolution
     * Admin only: Get Evolution Go status
     */
    static async getEvolutionConfig(_req, res) {
        const rawConfig = db_1.db.getEvolutionConfig();
        const liveStatus = await evolutionService_1.EvolutionService.checkStatus();
        res.json({
            success: true,
            config: {
                apiUrl: rawConfig.apiUrl,
                instanceName: rawConfig.instanceName,
                autoNotify: rawConfig.autoNotify,
                hasKey: Boolean(rawConfig.apiKey),
                connected: liveStatus.connected,
                message: liveStatus.message,
                lastChecked: rawConfig.lastChecked,
                details: liveStatus.details,
            },
        });
    }
    /**
     * PUT /api/config/evolution
     * Admin only: Update Evolution Go settings
     */
    static updateEvolutionConfig(req, res) {
        const { apiUrl, apiKey, instanceName, autoNotify } = req.body;
        const updated = db_1.db.updateEvolutionConfig({
            ...(apiUrl !== undefined ? { apiUrl: apiUrl.trim() } : {}),
            ...(apiKey !== undefined && apiKey !== '' ? { apiKey: apiKey.trim() } : {}),
            ...(instanceName !== undefined ? { instanceName: instanceName.trim() } : {}),
            ...(autoNotify !== undefined ? { autoNotify: Boolean(autoNotify) } : {}),
        });
        const user = req.user;
        db_1.db.addAuditLog({
            ownerName: user?.name || 'Owner',
            ownerPhone: user?.phone || '0000000000',
            action: 'EVOLUTION_CONFIG_UPDATED',
            details: `Updated Evolution Go settings (autoNotify: ${updated.autoNotify}).`,
            ip: req.ip || req.socket.remoteAddress || 'unknown',
        });
        res.json({
            success: true,
            message: 'Evolution Go configuration updated successfully.',
            config: {
                apiUrl: updated.apiUrl,
                instanceName: updated.instanceName,
                autoNotify: updated.autoNotify,
                hasKey: Boolean(updated.apiKey),
            },
        });
    }
    /**
     * POST /api/config/evolution-test
     * Admin only: Test sending message via Evolution Go
     */
    static async testEvolutionNotification(req, res) {
        const ownerConfig = db_1.db.getOwnerConfig();
        const testNumber = ownerConfig.owner1Whatsapp || ownerConfig.owner1Phone;
        const testMessage = `*PRIME TAXI ONE WAY — TEST NOTIFICATION*\nTime: ${new Date().toLocaleString('en-IN')}\nStatus: Evolution Go WhatsApp service is working properly.`;
        const result = await evolutionService_1.EvolutionService.sendTextMessage(testNumber, testMessage);
        if (result.success) {
            res.json({
                success: true,
                message: `Test notification sent successfully to ${ownerConfig.owner1Name} (${testNumber}).`,
                data: result.data,
            });
        }
        else {
            res.status(500).json({
                success: false,
                message: `Failed to send test notification: ${result.error}`,
            });
        }
    }
    /**
     * GET /api/config/audit-logs
     * Admin only: Retrieve audit logs
     */
    static getAuditLogs(_req, res) {
        const logs = db_1.db.getAuditLogs(150);
        res.json({
            success: true,
            total: logs.length,
            logs,
        });
    }
}
exports.ConfigController = ConfigController;
