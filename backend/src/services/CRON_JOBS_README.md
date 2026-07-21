# Cron Jobs Service

This document describes the automated cron jobs implemented for the Evince Events platform.

## Overview

The `CronJobService` manages all automated scheduled tasks including:
- Escrow release after events
- Payout processing
- Subscription payment reminders
- Subscription expiry handling
- Daily commission report generation

## Jobs

### 1. Escrow Release Job

**Schedule:** Every 6 hours  
**Requirements:** 12.1, 15.5

**Description:**  
Automatically releases escrow funds 24-48 hours after an event date has passed. This ensures that funds are held until the event successfully completes, allowing time for any immediate post-event issues to be resolved.

**Process:**
1. Finds all events that occurred 24-48 hours ago
2. Excludes cancelled events
3. Releases escrow for each eligible event
4. Triggers payout creation for the organizer

**Cron Expression:** `0 */6 * * *`

### 2. Payout Processing Job

**Schedule:** Every 6 hours  
**Requirements:** 12.3, 12.4, 12.5

**Description:**  
Processes pending payouts to event organizers. Includes retry logic for failed payouts (up to 3 attempts).

**Process:**
1. Finds all pending payouts with less than 3 attempts
2. Processes each payout through the payment gateway
3. Updates payout status based on result
4. Sends confirmation emails on success
5. Notifies admins on final failure

**Cron Expression:** `0 */6 * * *`

### 3. Subscription Reminder Job

**Schedule:** Daily at 9:00 AM  
**Requirements:** 18.2

**Description:**  
Sends payment reminder emails to users whose subscriptions are expiring in 7 days.

**Process:**
1. Finds active subscriptions expiring in exactly 7 days
2. Sends reminder email to each user
3. Includes renewal date and amount information

**Cron Expression:** `0 9 * * *`

### 4. Subscription Expiry Job

**Schedule:** Daily at 1:00 AM  
**Requirements:** 18.3

**Description:**  
Handles expired subscriptions by downgrading users to the starter plan.

**Process:**
1. Finds active subscriptions that have passed their expiry date
2. Updates subscription status to 'expired'
3. Downgrades user to starter plan
4. Sends expiry notification email

**Cron Expression:** `0 1 * * *`

### 5. Commission Report Job

**Schedule:** Daily at 2:00 AM  
**Requirements:** 14.1, 14.2, 14.3, 14.4, 14.5

**Description:**  
Generates daily commission reports for the previous day's transactions.

**Process:**
1. Collects all transactions from the previous day
2. Calculates total gross sales, commission, payouts, and refunds
3. Breaks down commission by subscription plan
4. Stores report in database for admin review

**Cron Expression:** `0 2 * * *`

## API Endpoints

### Get Available Jobs
```
GET /api/cron/jobs
Authorization: Admin only
```

Returns a list of all available cron jobs with their descriptions and schedules.

### Get Jobs Status
```
GET /api/cron/status
Authorization: Admin only
```

Returns the current status of all cron jobs (running/stopped).

### Trigger Job Manually
```
POST /api/cron/trigger/:jobName
Authorization: Admin only
```

Manually triggers a specific cron job. Useful for testing or handling special cases.

**Valid job names:**
- `escrowRelease`
- `payoutProcessing`
- `subscriptionReminder`
- `subscriptionExpiry`
- `commissionReport`

## Usage

### Starting Cron Jobs

Cron jobs are automatically started when the server starts:

```typescript
import { cronJobService } from './services/CronJobService';

// In server.ts
server.listen(PORT, () => {
  cronJobService.startAll();
});
```

### Stopping Cron Jobs

Cron jobs are automatically stopped on graceful shutdown:

```typescript
process.on('SIGTERM', () => {
  cronJobService.stopAll();
  server.close();
});
```

### Manual Triggering

For testing or administrative purposes, jobs can be triggered manually:

```typescript
// Via API
POST /api/cron/trigger/escrowRelease

// Or programmatically
await cronJobService.triggerJob('escrowRelease');
```

## Monitoring

### Logs

All cron jobs log their execution:
- Start time
- Number of items processed
- Success/failure for each item
- Completion time

Example log output:
```
[CRON] Running escrow release job...
[CRON] Found 5 events ready for escrow release
[CRON] Released escrow for event: 507f1f77bcf86cd799439011
[CRON] Escrow release job completed
```

### Error Handling

- Individual item failures don't stop the job
- Errors are logged with details
- Failed items can be retried on next run
- Critical failures notify administrators

## Configuration

### Cron Schedules

Schedules can be modified in `CronJobService.ts`:

```typescript
// Every 6 hours
cron.schedule('0 */6 * * *', async () => { ... });

// Daily at 9:00 AM
cron.schedule('0 9 * * *', async () => { ... });

// Daily at 1:00 AM
cron.schedule('0 1 * * *', async () => { ... });
```

### Cron Expression Format

```
* * * * *
│ │ │ │ │
│ │ │ │ └─── Day of week (0-7, 0 and 7 are Sunday)
│ │ │ └───── Month (1-12)
│ │ └─────── Day of month (1-31)
│ └───────── Hour (0-23)
└─────────── Minute (0-59)
```

## Dependencies

- `node-cron`: Cron job scheduling
- `EscrowService`: Escrow and payout management
- `SubscriptionService`: Subscription management
- `CommissionReportingService`: Financial reporting

## Testing

### Test Individual Jobs

```bash
# Via API (requires admin authentication)
curl -X POST http://localhost:5000/api/cron/trigger/escrowRelease \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

### Check Job Status

```bash
curl http://localhost:5000/api/cron/status \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

## Troubleshooting

### Jobs Not Running

1. Check server logs for startup errors
2. Verify cron service started: `GET /api/cron/status`
3. Check for database connection issues

### Jobs Running But Failing

1. Check individual job logs
2. Verify service dependencies are working
3. Check database for data integrity
4. Verify external API connections (payment gateways, email)

### Manual Recovery

If a job fails repeatedly:
1. Check logs for specific error
2. Fix underlying issue
3. Manually trigger job: `POST /api/cron/trigger/:jobName`
4. Verify results in database

## Best Practices

1. **Monitor Logs:** Regularly review cron job logs
2. **Test Changes:** Test schedule changes in development first
3. **Graceful Shutdown:** Always stop jobs before server shutdown
4. **Error Handling:** Ensure jobs handle errors gracefully
5. **Idempotency:** Jobs should be safe to run multiple times
6. **Performance:** Keep job execution time reasonable
7. **Notifications:** Set up alerts for critical job failures

## Future Enhancements

Potential improvements:
- Job execution history tracking
- Performance metrics
- Configurable schedules via admin panel
- Job dependency management
- Distributed job execution for scaling
