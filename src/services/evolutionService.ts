import axios from 'axios';
import { db } from '../models/db';

export class EvolutionService {
  /**
   * Format phone number to international WhatsApp format (e.g., 919153711640)
   */
  public static formatPhoneNumber(phone: string): string {
    const cleaned = (phone || '').replace(/\D/g, '');
    if (cleaned.length === 10) {
      return `91${cleaned}`;
    }
    return cleaned;
  }

  /**
   * Check connection status of Evolution Go backend
   */
  public static async checkStatus(): Promise<{ connected: boolean; message: string; details?: any }> {
    const config = db.getEvolutionConfig();

    if (!config.apiUrl || !config.apiKey) {
      return {
        connected: false,
        message: 'Evolution Go is not configured (API URL or API key missing). Direct wa.me WhatsApp booking is active.',
      };
    }

    try {
      const response = await axios.get(`${config.apiUrl.replace(/\/$/, '')}/instance/fetchInstances`, {
        headers: {
          apikey: config.apiKey,
        },
        timeout: 3000,
      });

      const instances = response.data;
      const target = Array.isArray(instances)
        ? instances.find((inst: any) => inst.name === config.instanceName || inst.instanceName === config.instanceName)
        : null;

      const isConnected = target ? target.connectionStatus === 'open' || target.status === 'open' : false;

      db.updateEvolutionConfig({
        connected: isConnected,
        lastChecked: new Date().toISOString(),
      });

      return {
        connected: isConnected,
        message: isConnected
          ? `Evolution Go connected. Instance "${config.instanceName}" is active.`
          : `Evolution Go reachable, but instance "${config.instanceName}" is not yet paired via QR code.`,
        details: target || response.data,
      };
    } catch (error: any) {
      db.updateEvolutionConfig({
        connected: false,
        lastChecked: new Date().toISOString(),
      });

      return {
        connected: false,
        message: error.code === 'ECONNREFUSED'
          ? 'Evolution Go backend server is offline or unreachable on configured port.'
          : (error.response?.data?.message || error.message || 'Failed to connect to Evolution Go.'),
      };
    }
  }

  /**
   * Send automated WhatsApp text message to a specific number
   */
  public static async sendTextMessage(toPhone: string, messageText: string): Promise<{ success: boolean; data?: any; error?: string }> {
    const config = db.getEvolutionConfig();
    const formattedNumber = this.formatPhoneNumber(toPhone);

    if (!config.apiUrl || !config.apiKey) {
      return { success: false, error: 'Evolution Go API credentials not configured.' };
    }

    const endpoint = `${config.apiUrl.replace(/\/$/, '')}/message/sendText/${config.instanceName}`;

    try {
      const response = await axios.post(
        endpoint,
        {
          number: formattedNumber,
          text: messageText,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            apikey: config.apiKey,
          },
          timeout: 6000,
        }
      );

      return { success: true, data: response.data };
    } catch (error: any) {
      const errMsg = error.response?.data?.message || error.message || 'Failed to send WhatsApp message.';
      console.warn(`[EvolutionService] Failed sending to ${formattedNumber}:`, errMsg);
      return { success: false, error: errMsg };
    }
  }

  /**
   * Dispatch booking notification to both business owners
   */
  public static async notifyBothOwners(messageText: string): Promise<{
    attempted: boolean;
    success: boolean;
    sentTo: string[];
    errors: string[];
  }> {
    const config = db.getEvolutionConfig();
    const ownerConfig = db.getOwnerConfig();

    if (!config.autoNotify || !config.apiUrl || !config.apiKey) {
      return {
        attempted: false,
        success: false,
        sentTo: [],
        errors: ['Auto notification disabled or Evolution Go not configured.'],
      };
    }

    const recipients = [
      { name: ownerConfig.owner1Name, phone: ownerConfig.owner1Whatsapp || ownerConfig.owner1Phone },
      { name: ownerConfig.owner2Name, phone: ownerConfig.owner2Whatsapp || ownerConfig.owner2Phone },
    ].filter((r) => r.phone);

    const sentTo: string[] = [];
    const errors: string[] = [];

    for (const recipient of recipients) {
      const result = await this.sendTextMessage(recipient.phone, messageText);
      if (result.success) {
        sentTo.push(`${recipient.name} (${recipient.phone})`);
      } else {
        errors.push(`${recipient.name}: ${result.error}`);
      }
    }

    return {
      attempted: true,
      success: sentTo.length > 0,
      sentTo,
      errors,
    };
  }
}
