import { MonitoringService } from './MonitoringService';
import { getLogger } from '../utils/logger';

const log = getLogger('MonitoringJobService.ts');

export class MonitoringJobService {
  private monitoringService: MonitoringService;

  constructor() {
    this.monitoringService = new MonitoringService();
  }

  async runMonitoringChecks(): Promise<void> {
    log.info('[MonitoringJob] Running monitoring checks...');

    try {
      await this.monitoringService.checkGatewayHealth();
      log.info('[MonitoringJob] Gateway health check completed');

      await this.monitoringService.trackSubscriptionExpiry();
      log.info('[MonitoringJob] Subscription expiry check completed');

      log.info('[MonitoringJob] All monitoring checks completed successfully');
    } catch (error) {
      log.error('[MonitoringJob] Error running monitoring checks', { error });
    }
  }

  startMonitoringJobs(): void {
    log.info('[MonitoringJob] Starting monitoring jobs...');

    setInterval(async () => {
      try {
        await this.monitoringService.checkGatewayHealth();
      } catch (error) {
        log.error('[MonitoringJob] Gateway health check error', { error });
      }
    }, 5 * 60 * 1000);

    setInterval(async () => {
      try {
        await this.monitoringService.trackSubscriptionExpiry();
      } catch (error) {
        log.error('[MonitoringJob] Subscription expiry check error', { error });
      }
    }, 60 * 60 * 1000);

    this.runMonitoringChecks();

    log.info('[MonitoringJob] Monitoring jobs started successfully');
  }
}

export default MonitoringJobService;
