import { Request, Response } from 'express';
import { cronJobService } from '../services/CronJobService';

export const getCronJobsStatus = async (req: Request, res: Response) => {
  try {
    const status = cronJobService.getJobsStatus();
    
    res.json({
      success: true,
      jobs: status
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to get cron jobs status',
      error: error.message
    });
  }
};

export const triggerCronJob = async (req: Request, res: Response) => {
  try {
    const { jobName } = req.params;
    
    const validJobs = [
      'escrowRelease',
      'payoutProcessing',
      'subscriptionReminder',
      'subscriptionExpiry',
      'commissionReport'
    ];
    
    if (!validJobs.includes(jobName)) {
      return res.status(400).json({
        success: false,
        message: `Invalid job name. Valid jobs: ${validJobs.join(', ')}`
      });
    }
    
    await cronJobService.triggerJob(jobName);
    
    res.json({
      success: true,
      message: `Job ${jobName} triggered successfully`
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to trigger cron job',
      error: error.message
    });
  }
};

export const getAvailableJobs = async (req: Request, res: Response) => {
  try {
    const jobs = [
      {
        name: 'escrowRelease',
        description: 'Release escrow 24-48 hours after event date',
        schedule: 'Every 6 hours',
        requirements: ['12.1', '15.5']
      },
      {
        name: 'payoutProcessing',
        description: 'Process pending payouts',
        schedule: 'Every 6 hours',
        requirements: ['12.3', '12.4', '12.5']
      },
      {
        name: 'subscriptionReminder',
        description: 'Send subscription payment reminders 7 days before expiry',
        schedule: 'Daily at 9:00 AM',
        requirements: ['18.2']
      },
      {
        name: 'subscriptionExpiry',
        description: 'Handle subscription expiry',
        schedule: 'Daily at 1:00 AM',
        requirements: ['18.3']
      },
      {
        name: 'commissionReport',
        description: 'Generate daily commission reports',
        schedule: 'Daily at 2:00 AM',
        requirements: ['14.1', '14.2', '14.3', '14.4', '14.5']
      }
    ];
    
    res.json({
      success: true,
      jobs
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to get available jobs',
      error: error.message
    });
  }
};
