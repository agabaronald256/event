import { MonitoringService } from './MonitoringService';

export class MonitoringJobService {
  private monitoringService: MonitoringService;

  constructor() {
    this.monitoringService = new MonitoringService();
  }

  async runMonitoringChecks(): Promise<void> {
    console.log('[MonitoringJob] Running monitoring checks...');

    try {
      await this.monitoringService.checkGatewayHealth();
      console.log('[MonitoringJob] Gateway health check completed');

      await this.monitoringService.trackSubscriptionExpiry();
      console.log('[MonitoringJob] Subscription expiry check completed');

      console.log('[MonitoringJob] All monitoring checks completed successfully');
    } catch (error) {
      console.error('[MonitoringJob] Error running monitoring checks:', error);
    }
  }

  startMonitoringJobs(): void {
    console.log('[MonitoringJob] Starting monitoring jobs...');

    setInterval(async () => {
      try {
        await this.monitoringService.checkGatewayHealth();
      } catch (error) {
        console.error('[MonitoringJob] Gateway health check error:', error);
      }
    }, 5 * 60 * 1000);

    setInterval(async () => {
      try {
        await this.monitoringService.trackSubscriptionExpiry();
      } catch (error) {
        console.error('[MonitoringJob] Subscription expiry check error:', error);
      }
    }, 60 * 60 * 1000);

    this.runMonitoringChecks();

    console.log('[MonitoringJob] Monitoring jobs started successfully');
  }
}

export default MonitoringJobService;
