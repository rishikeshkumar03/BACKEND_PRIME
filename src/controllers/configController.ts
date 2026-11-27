import { Request, Response } from 'express';
import { db } from '../models/db';
import { AuthenticatedRequest } from '../middleware/auth';
import { EvolutionService } from '../services/evolutionService';

export class ConfigController {
  /**
   * GET /api/config/owners
   * Public: Retrieve current owner contact configuration
   */
  public static getOwnersConfig(_req: Request, res: Response): void {
    const config = db.getOwnerConfig();
    res.json({
      success: true,
      owners: config,
    });
  }

  /**
   * PUT /api/config/owners
   * Admin only: Update owner phone numbers
   */
  public static updateOwnersConfig(req: AuthenticatedRequest, res: Response): void {
    const updates = req.body;
    const updated = db.updateOwnerConfig(updates);

    const user = req.user;
    db.addAuditLog({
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
  public static async getEvolutionConfig(_req: AuthenticatedRequest, res: Response): Promise<void> {
    const rawConfig = db.getEvolutionConfig();
    const liveStatus = await EvolutionService.checkStatus();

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
  public static updateEvolutionConfig(req: AuthenticatedRequest, res: Response): void {
    const { apiUrl, apiKey, instanceName, autoNotify } = req.body;

    const updated = db.updateEvolutionConfig({
      ...(apiUrl !== undefined ? { apiUrl: apiUrl.trim() } : {}),
      ...(apiKey !== undefined && apiKey !== '' ? { apiKey: apiKey.trim() } : {}),
      ...(instanceName !== undefined ? { instanceName: instanceName.trim() } : {}),
      ...(autoNotify !== undefined ? { autoNotify: Boolean(autoNotify) } : {}),
    });

    const user = req.user;
    db.addAuditLog({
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
  public static async testEvolutionNotification(req: AuthenticatedRequest, res: Response): Promise<void> {
    const ownerConfig = db.getOwnerConfig();
    const testNumber = ownerConfig.owner1Whatsapp || ownerConfig.owner1Phone;
    const testMessage = `*PRIME TAXI ONE WAY — TEST NOTIFICATION*\nTime: ${new Date().toLocaleString('en-IN')}\nStatus: Evolution Go WhatsApp service is working properly.`;

    const result = await EvolutionService.sendTextMessage(testNumber, testMessage);

    if (result.success) {
      res.json({
        success: true,
        message: `Test notification sent successfully to ${ownerConfig.owner1Name} (${testNumber}).`,
        data: result.data,
      });
    } else {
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
  public static getAuditLogs(_req: AuthenticatedRequest, res: Response): void {
    const logs = db.getAuditLogs(150);
    res.json({
      success: true,
      total: logs.length,
      logs,
    });
  }
}
