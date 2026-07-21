import { db } from '../utils/db';
import { Payout, Subscription, SystemAlert, GatewayHealthCheck } from '../models';
import axios from 'axios';
import { getLogger } from '../utils/logger';

const log = getLogger('MonitoringService.ts');

export class MonitoringService {
  private alertingService: AlertingService;

  constructor() {
    this.alertingService = new AlertingService();
  }

  async trackPaymentFailure(
    orderId: string,
    gateway: string,
    errorMessage: string,
    gatewayResponse: any
  ): Promise<void> {
    try {
      await db.create('payment_logs', {
        order_id: orderId,
        action: 'failed',
        gateway,
        reference: gatewayResponse.reference || 'N/A',
        amount: gatewayResponse.amount || 0,
        currency: gatewayResponse.currency || 'UGX',
        status: 'failed',
        gateway_response: gatewayResponse,
        error_message: errorMessage,
        ip_address: null,
        user_agent: null
      });

      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
      const recentFailures = await db.count('payment_logs', {
        action: 'failed',
        created_at: { $gte: oneHourAgo }
      });

      const recentTotal = await db.count('payment_logs', {
        action: ['initiated', 'completed', 'failed'],
        created_at: { $gte: oneHourAgo }
      });

      const failureRate = recentTotal > 0 ? (recentFailures / recentTotal) * 100 : 0;

      if (failureRate > 10) {
        await this.alertingService.createAlert({
          type: 'payment_failure',
          severity: failureRate > 25 ? 'critical' : 'high',
          title: 'High Payment Failure Rate Detected',
          message: `Payment failure rate is ${failureRate.toFixed(2)}% in the last hour (${recentFailures}/${recentTotal} payments failed)`,
          metadata: { failureRate, recentFailures, recentTotal, gateway, lastError: errorMessage }
        });
      }
    } catch (error) {
      log.error('Error tracking payment failure', { error });
    }
  }

  async trackWebhookFailure(
    reference: string,
    gateway: string,
    errorMessage: string,
    payload: any
  ): Promise<void> {
    try {
      await db.create('payment_logs', {
        order_id: payload.orderId || 'unknown',
        action: 'webhook_received',
        gateway,
        reference,
        amount: payload.amount || 0,
        currency: payload.currency || 'UGX',
        status: 'failed',
        gateway_response: payload,
        error_message: errorMessage,
        ip_address: null,
        user_agent: null
      });

      await this.alertingService.createAlert({
        type: 'webhook_failure',
        severity: 'high',
        title: 'Webhook Processing Failed',
        message: `Failed to process webhook from ${gateway} for reference ${reference}: ${errorMessage}`,
        metadata: { reference, gateway, errorMessage, payload }
      });
    } catch (error) {
      log.error('Error tracking webhook failure', { error });
    }
  }

  async trackPayoutFailure(payoutId: string, errorMessage: string): Promise<void> {
    try {
      const payout = await db.findById<Payout>('payouts', payoutId, '*, organizer:organizer_id(*)');
      if (!payout) return;

      await this.alertingService.createAlert({
        type: 'payout_failure',
        severity: payout.attempts >= 3 ? 'critical' : 'high',
        title: 'Payout Processing Failed',
        message: `Payout ${payoutId} failed after ${payout.attempts} attempts: ${errorMessage}`,
        metadata: {
          payoutId,
          organizerId: payout.organizer_id,
          amount: payout.net_amount,
          currency: payout.currency,
          attempts: payout.attempts,
          errorMessage
        }
      });
    } catch (error) {
      log.error('Error tracking payout failure', { error });
    }
  }

  async trackSubscriptionExpiry(): Promise<void> {
    try {
      const sevenDaysFromNow = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

      const expiringSubscriptions = await db.find<Subscription>('subscriptions', {
        status: 'active',
        current_period_end: { $lte: sevenDaysFromNow, $gte: new Date().toISOString() }
      }, { select: '*, user:user_id(*)' });

      if (expiringSubscriptions.length > 0) {
        await this.alertingService.createAlert({
          type: 'subscription_expiry',
          severity: 'medium',
          title: 'Subscriptions Expiring Soon',
          message: `${expiringSubscriptions.length} subscriptions will expire in the next 7 days`,
          metadata: {
            count: expiringSubscriptions.length,
            subscriptions: expiringSubscriptions.map(s => ({
              id: s.id,
              userId: s.user_id,
              plan: s.plan,
              expiryDate: s.current_period_end
            }))
          }
        });
      }

      const expiredSubscriptions = await db.find<Subscription>('subscriptions', {
        status: 'active',
        current_period_end: { $lt: new Date().toISOString() }
      });

      if (expiredSubscriptions.length > 0) {
        await this.alertingService.createAlert({
          type: 'subscription_expiry',
          severity: 'high',
          title: 'Expired Subscriptions Not Processed',
          message: `${expiredSubscriptions.length} subscriptions have expired but status not updated`,
          metadata: {
            count: expiredSubscriptions.length,
            subscriptionIds: expiredSubscriptions.map(s => s.id)
          }
        });
      }
    } catch (error) {
      log.error('Error tracking subscription expiry', { error });
    }
  }

  async checkGatewayHealth(): Promise<void> {
    try {
      const startTime = Date.now();
      let status: 'healthy' | 'degraded' | 'down' = 'healthy';
      let statusCode: number | undefined;
      let errorMessage: string | undefined;

      try {
        const response = await axios.get('https://api.flutterwave.com/v3/banks/NG', {
          headers: {
            Authorization: `Bearer ${process.env.FLUTTERWAVE_SECRET_KEY}`
          },
          timeout: 5000
        });

        statusCode = response.status;
        const responseTime = Date.now() - startTime;

        if (responseTime > 3000) {
          status = 'degraded';
        } else if (responseTime > 5000) {
          status = 'down';
        }
      } catch (error: any) {
        status = 'down';
        statusCode = error.response?.status;
        errorMessage = error.message;
      }

      const responseTime = Date.now() - startTime;

      await db.create('gateway_health_checks', {
        gateway: 'flutterwave',
        status,
        response_time: responseTime,
        endpoint: '/v3/banks/NG',
        status_code: statusCode,
        error_message: errorMessage,
        metadata: {},
        checked_at: new Date().toISOString()
      });

      if (status === 'down') {
        await this.alertingService.createAlert({
          type: 'gateway_health',
          severity: 'critical',
          title: 'Payment Gateway Down',
          message: `Flutterwave API is not responding. Status: ${statusCode || 'timeout'}, Error: ${errorMessage}`,
          metadata: { gateway: 'flutterwave', responseTime, statusCode, errorMessage }
        });
      } else if (status === 'degraded') {
        await this.alertingService.createAlert({
          type: 'gateway_health',
          severity: 'medium',
          title: 'Payment Gateway Degraded',
          message: `Flutterwave API response time is slow: ${responseTime}ms`,
          metadata: { gateway: 'flutterwave', responseTime, statusCode }
        });
      }
    } catch (error) {
      log.error('Error checking gateway health', { error });
    }
  }

  async trackEmailFailure(emailId: string): Promise<void> {
    try {
      const email = await db.findById<any>('email_queue', emailId);
      if (!email) return;

      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
      const recentFailures = await db.count('email_queue', {
        status: 'failed',
        updated_at: { $gte: oneHourAgo }
      });

      if (recentFailures > 10) {
        await this.alertingService.createAlert({
          type: 'email_failure',
          severity: 'high',
          title: 'High Email Failure Rate',
          message: `${recentFailures} emails failed to send in the last hour`,
          metadata: {
            recentFailures,
            lastFailedEmail: {
              id: email.id,
              to: email.to_email,
              subject: email.subject,
              error: email.error
            }
          }
        });
      }
    } catch (error) {
      log.error('Error tracking email failure', { error });
    }
  }

  async getDashboardData(timeRange: '1h' | '24h' | '7d' | '30d' = '24h'): Promise<any> {
    const timeRanges = {
      '1h': 60 * 60 * 1000,
      '24h': 24 * 60 * 60 * 1000,
      '7d': 7 * 24 * 60 * 60 * 1000,
      '30d': 30 * 24 * 60 * 60 * 1000
    };

    const startTime = new Date(Date.now() - timeRanges[timeRange]).toISOString();

    const paymentMetrics = await this.getPaymentMetrics(startTime);
    const webhookMetrics = await this.getWebhookMetrics(startTime);
    const payoutMetrics = await this.getPayoutMetrics(startTime);
    const gatewayHealth = await this.getGatewayHealthMetrics(startTime);

    const activeAlerts = await db.find<SystemAlert>('system_alerts', {
      status: ['active', 'acknowledged']
    }, { sort: { column: 'created_at', ascending: false }, range: [0, 19] });

    return {
      timeRange,
      startTime,
      paymentMetrics,
      webhookMetrics,
      payoutMetrics,
      gatewayHealth,
      activeAlerts
    };
  }

  private async getPaymentMetrics(startTime: string) {
    const total = await db.count('payment_logs', {
      action: ['initiated', 'completed', 'failed'],
      created_at: { $gte: startTime }
    });

    const successful = await db.count('payment_logs', {
      action: 'completed',
      created_at: { $gte: startTime }
    });

    const failed = await db.count('payment_logs', {
      action: 'failed',
      created_at: { $gte: startTime }
    });

    const successRate = total > 0 ? (successful / total) * 100 : 0;

    const completedOrders = await db.find<any>('orders', {
      payment_status: 'completed',
      created_at: { $gte: startTime }
    });
    const totalAmount = completedOrders.reduce((sum: number, o: any) => sum + o.total, 0);

    return {
      total,
      successful,
      failed,
      successRate: successRate.toFixed(2),
      totalAmount
    };
  }

  private async getWebhookMetrics(startTime: string) {
    const total = await db.count('payment_logs', {
      action: 'webhook_received',
      created_at: { $gte: startTime }
    });

    const failed = await db.count('payment_logs', {
      action: 'webhook_received',
      status: 'failed',
      created_at: { $gte: startTime }
    });

    const successRate = total > 0 ? ((total - failed) / total) * 100 : 0;

    return { total, failed, successRate: successRate.toFixed(2) };
  }

  private async getPayoutMetrics(startTime: string) {
    const total = await db.count('payouts', {
      created_at: { $gte: startTime }
    });

    const completed = await db.count('payouts', {
      status: 'completed',
      created_at: { $gte: startTime }
    });

    const failed = await db.count('payouts', {
      status: 'failed',
      created_at: { $gte: startTime }
    });

    const pending = await db.count('payouts', {
      status: ['pending', 'processing'],
      created_at: { $gte: startTime }
    });

    const successRate = total > 0 ? (completed / total) * 100 : 0;

    const completedPayouts = await db.find<any>('payouts', {
      status: 'completed',
      created_at: { $gte: startTime }
    });
    const totalAmount = completedPayouts.reduce((sum: number, p: any) => sum + p.net_amount, 0);

    return {
      total,
      completed,
      failed,
      pending,
      successRate: successRate.toFixed(2),
      totalAmount
    };
  }

  private async getGatewayHealthMetrics(startTime: string) {
    const checks = await db.find<GatewayHealthCheck>('gateway_health_checks', {
      checked_at: { $gte: startTime }
    }, { sort: { column: 'checked_at', ascending: false } });

    const latestCheck = checks[0];

    const avgResponseTime = checks.length > 0
      ? checks.reduce((sum, check) => sum + check.response_time, 0) / checks.length
      : 0;

    const downtime = checks.filter(c => c.status === 'down').length;
    const uptime = checks.length > 0 ? ((checks.length - downtime) / checks.length) * 100 : 100;

    return {
      currentStatus: latestCheck?.status || 'unknown',
      lastChecked: latestCheck?.checked_at,
      avgResponseTime: avgResponseTime.toFixed(2),
      uptime: uptime.toFixed(2),
      totalChecks: checks.length,
      downtime
    };
  }
}

export class AlertingService {
  async createAlert(alertData: {
    type: 'payment_failure' | 'webhook_failure' | 'payout_failure' | 'subscription_expiry' | 'gateway_health' | 'email_failure';
    severity: 'low' | 'medium' | 'high' | 'critical';
    title: string;
    message: string;
    metadata: any;
  }): Promise<void> {
    try {
      const existingAlert = await db.findOne<SystemAlert>('system_alerts', {
        type: alertData.type,
        status: ['active', 'acknowledged'],
        created_at: { $gte: new Date(Date.now() - 60 * 60 * 1000).toISOString() }
      });

      if (existingAlert) {
        await db.update('system_alerts', existingAlert.id, {
          message: alertData.message,
          metadata: alertData.metadata,
          severity: alertData.severity
        });
        return;
      }

      const alert = await db.create<SystemAlert>('system_alerts', {
        ...alertData,
        status: 'active',
        notifications_sent: 0,
        last_notification_at: null,
        acknowledged_by: null,
        acknowledged_at: null,
        resolved_by: null,
        resolved_at: null
      });

      if (alert && (alertData.severity === 'critical' || alertData.severity === 'high')) {
        await this.sendAlertNotification(alert);
      }
    } catch (error) {
      log.error('Error creating alert', { error });
    }
  }

  private async sendAlertNotification(alert: SystemAlert): Promise<void> {
    try {
      const { EmailService } = await import('./EmailService');
      const emailService = new EmailService();

      const adminEmail = process.env.ADMIN_EMAIL || 'admin@evinceevents.com';

      await emailService.sendEmail({
        to: adminEmail,
        subject: `[${alert.severity.toUpperCase()}] ${alert.title}`,
        template: 'system-alert',
        data: {
          severity: alert.severity,
          title: alert.title,
          message: alert.message,
          type: alert.type,
          timestamp: alert.created_at,
          metadata: JSON.stringify(alert.metadata, null, 2)
        }
      });

      await db.update('system_alerts', alert.id, {
        notifications_sent: (alert.notifications_sent || 0) + 1,
        last_notification_at: new Date().toISOString()
      });
    } catch (error) {
      log.error('Error sending alert notification', { error });
    }
  }

  async acknowledgeAlert(alertId: string, userId: string): Promise<void> {
    await db.update('system_alerts', alertId, {
      status: 'acknowledged',
      acknowledged_by: userId,
      acknowledged_at: new Date().toISOString()
    });
  }

  async resolveAlert(alertId: string, userId: string): Promise<void> {
    await db.update('system_alerts', alertId, {
      status: 'resolved',
      resolved_by: userId,
      resolved_at: new Date().toISOString()
    });
  }
}

export default MonitoringService;
