import { Request, Response } from 'express';
import { MonitoringService, AlertingService } from '../services/MonitoringService';
import { db } from '../utils/db';
import { User } from '../types/database';
import { getLogger } from '../utils/logger';

const log = getLogger('monitoringController.ts');

interface AuthRequest extends Request {
  user?: User;
}

const monitoringService = new MonitoringService();
const alertingService = new AlertingService();

export const getDashboard = async (req: Request, res: Response) => {
  try {
    const timeRange = (req.query.timeRange as '1h' | '24h' | '7d' | '30d') || '24h';
    const dashboardData = await monitoringService.getDashboardData(timeRange);

    res.json({
      success: true,
      data: dashboardData
    });
  } catch (error: any) {
    log.error('Error fetching dashboard data', { error });
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard data',
      error: error.message
    });
  }
};

export const getAlerts = async (req: Request, res: Response) => {
  try {
    const {
      type,
      severity,
      status,
      page = 1,
      limit = 20
    } = req.query;

    const query: any = {};
    if (type) query.type = type;
    if (severity) query.severity = severity;
    if (status) query.status = status;

    const skip = (Number(page) - 1) * Number(limit);

    const alerts = await db.find('system_alerts', query, {
      sort: { column: 'created_at', ascending: false },
      range: [skip, skip + Number(limit) - 1],
      select: '*, acknowledged_by(id, first_name, last_name, email), resolved_by(id, first_name, last_name, email)'
    });

    const total = await db.count('system_alerts', query);

    res.json({
      success: true,
      data: {
        alerts,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit))
        }
      }
    });
  } catch (error: any) {
    log.error('Error fetching alerts', { error });
    res.status(500).json({
      success: false,
      message: 'Failed to fetch alerts',
      error: error.message
    });
  }
};

export const acknowledgeAlert = async (req: AuthRequest, res: Response) => {
  try {
    const { alertId } = req.params;
    const userId = req.user?.id || '';

    await alertingService.acknowledgeAlert(alertId, userId);

    res.json({
      success: true,
      message: 'Alert acknowledged successfully'
    });
  } catch (error: any) {
    log.error('Error acknowledging alert', { error });
    res.status(500).json({
      success: false,
      message: 'Failed to acknowledge alert',
      error: error.message
    });
  }
};

export const resolveAlert = async (req: AuthRequest, res: Response) => {
  try {
    const { alertId } = req.params;
    const userId = req.user?.id || '';

    await alertingService.resolveAlert(alertId, userId);

    res.json({
      success: true,
      message: 'Alert resolved successfully'
    });
  } catch (error: any) {
    log.error('Error resolving alert', { error });
    res.status(500).json({
      success: false,
      message: 'Failed to resolve alert',
      error: error.message
    });
  }
};

export const getPaymentLogs = async (req: Request, res: Response) => {
  try {
    const {
      event,
      gateway,
      status,
      reference,
      startDate,
      endDate,
      page = 1,
      limit = 50
    } = req.query;

    const query: any = {};
    if (event) query.event = event;
    if (gateway) query.gateway = gateway;
    if (status) query.status = status;
    if (reference) query.reference = `%${reference}%`;
    
    if (startDate || endDate) {
      query.created_at = {};
      if (startDate) query.created_at.$gte = new Date(startDate as string).toISOString();
      if (endDate) query.created_at.$lte = new Date(endDate as string).toISOString();
    }

    const skip = (Number(page) - 1) * Number(limit);

    const logs = await db.find('payment_logs', query, {
      sort: { column: 'created_at', ascending: false },
      range: [skip, skip + Number(limit) - 1],
      select: '*, order:order_id(order_number, total, currency)'
    });

    const total = await db.count('payment_logs', query);

    res.json({
      success: true,
      data: {
        logs,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit))
        }
      }
    });
  } catch (error: any) {
    log.error('Error fetching payment logs', { error });
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payment logs',
      error: error.message
    });
  }
};

export const getGatewayHealth = async (req: Request, res: Response) => {
  try {
    const { gateway = 'flutterwave', hours = 24 } = req.query;
    
    const startTime = new Date(Date.now() - Number(hours) * 60 * 60 * 1000);

    const healthChecks = await db.find('gateway_health_checks', {
      gateway,
      checked_at: { $gte: startTime.toISOString() }
    }, {
      sort: { column: 'checked_at', ascending: false }
    });

    const total = healthChecks.length;
    const healthy = healthChecks.filter(c => (c as any).status === 'healthy').length;
    const degraded = healthChecks.filter(c => (c as any).status === 'degraded').length;
    const down = healthChecks.filter(c => (c as any).status === 'down').length;

    const avgResponseTime = total > 0
      ? healthChecks.reduce((sum: number, c: any) => sum + c.response_time, 0) / total
      : 0;

    const uptime = total > 0 ? ((healthy + degraded) / total) * 100 : 100;

    res.json({
      success: true,
      data: {
        gateway,
        timeRange: `${hours}h`,
        statistics: {
          total,
          healthy,
          degraded,
          down,
          avgResponseTime: avgResponseTime.toFixed(2),
          uptime: uptime.toFixed(2)
        },
        checks: healthChecks
      }
    });
  } catch (error: any) {
    log.error('Error fetching gateway health', { error });
    res.status(500).json({
      success: false,
      message: 'Failed to fetch gateway health',
      error: error.message
    });
  }
};

export const triggerHealthCheck = async (req: Request, res: Response) => {
  try {
    await monitoringService.checkGatewayHealth();

    res.json({
      success: true,
      message: 'Health check triggered successfully'
    });
  } catch (error: any) {
    log.error('Error triggering health check', { error });
    res.status(500).json({
      success: false,
      message: 'Failed to trigger health check',
      error: error.message
    });
  }
};

export const getAlertStatistics = async (req: Request, res: Response) => {
  try {
    const { days = 7 } = req.query;
    const startTime = new Date(Date.now() - Number(days) * 24 * 60 * 60 * 1000);

    const alerts = await db.find('system_alerts', {
      created_at: { $gte: startTime.toISOString() }
    });

    const alertsByType = alerts.reduce((acc: Record<string, any>, alert: any) => {
      const t = alert.type;
      if (!acc[t]) {
        acc[t] = { _id: t, count: 0, critical: 0, high: 0, medium: 0, low: 0 };
      }
      acc[t].count++;
      if (alert.severity === 'critical') acc[t].critical++;
      else if (alert.severity === 'high') acc[t].high++;
      else if (alert.severity === 'medium') acc[t].medium++;
      else if (alert.severity === 'low') acc[t].low++;
      return acc;
    }, {});

    const activeAlerts = await db.count('system_alerts', { status: 'active' });
    const acknowledgedAlerts = await db.count('system_alerts', {
      status: 'acknowledged',
      created_at: { $gte: startTime.toISOString() }
    });
    const resolvedAlerts = await db.count('system_alerts', {
      status: 'resolved',
      created_at: { $gte: startTime.toISOString() }
    });

    res.json({
      success: true,
      data: {
        timeRange: `${days}d`,
        alertsByType: Object.values(alertsByType),
        summary: {
          active: activeAlerts,
          acknowledged: acknowledgedAlerts,
          resolved: resolvedAlerts,
          total: activeAlerts + acknowledgedAlerts + resolvedAlerts
        }
      }
    });
  } catch (error: any) {
    log.error('Error fetching alert statistics', { error });
    res.status(500).json({
      success: false,
      message: 'Failed to fetch alert statistics',
      error: error.message
    });
  }
};
