# Admin Financial Dashboard - User Guide

## Overview

The Admin Financial Dashboard provides comprehensive visibility into the Evince Events platform's financial health, including commission revenue, escrow balances, payout management, and organizer performance tracking.

## Accessing the Dashboard

1. Log in to the admin panel with your admin credentials
2. Navigate to the Admin Panel
3. Click on the "Financial Dashboard" tab

## Dashboard Sections

### 1. Financial Summary Cards

The top of the dashboard displays four key metrics:

#### Total Platform Revenue
- **What it shows**: Total commission earned by the platform across all transactions
- **Calculation**: Sum of all platform commissions from escrow transactions
- **Additional info**: Average commission rate (weighted average across all plans)
- **Use case**: Track overall platform profitability

#### Total Gross Sales
- **What it shows**: Total ticket sales revenue across all events
- **Calculation**: Sum of all gross amounts from completed orders
- **Use case**: Understand total transaction volume on the platform

#### Escrow Balance
- **What it shows**: Total funds currently held in escrow
- **Calculation**: Sum of net amounts in "held" status
- **Use case**: Monitor funds awaiting event completion before payout

#### Pending Payouts
- **What it shows**: Total amount of payouts waiting to be processed
- **Calculation**: Sum of all payouts in "pending" or "processing" status
- **Additional info**: Count of pending payout transactions
- **Use case**: Track outstanding payment obligations to organizers

### 2. Commission Breakdown by Plan

Visual breakdown showing commission revenue from each subscription tier:

- **Starter (3.5%)**: Commission from free-tier organizers
- **Professional (2.9%)**: Commission from professional plan subscribers
- **Enterprise (2.5%)**: Commission from enterprise plan subscribers

**Use case**: Understand which subscription tiers generate the most revenue

### 3. Escrow Balance Breakdown

Shows the distribution of escrow funds by status:

- **Held**: Funds awaiting event completion (events haven't occurred yet)
- **Released**: Funds ready for payout (events completed, awaiting payout processing)
- **Paid Out**: Funds successfully transferred to organizers
- **Refunded**: Funds returned to customers due to cancellations

**Use case**: Monitor the escrow lifecycle and identify bottlenecks

### 4. Monthly Commission Revenue

6-month trend showing:
- Commission earned each month
- Gross sales each month
- Number of transactions

**Use case**: Track revenue trends and identify growth patterns

### 5. Pending Payouts Table

Comprehensive table of all payouts awaiting processing:

**Columns**:
- **Organizer**: Name of the event organizer
- **Event**: Event title (or "Multiple Events" for aggregated payouts)
- **Amount**: Payout amount and currency
- **Status**: Current status (pending/processing)
- **Attempts**: Number of payout attempts made
- **Created**: Date the payout was initiated

**Use case**: Monitor payout queue and identify delays

### 6. Failed Payouts Alert Section

⚠️ **Critical Section** - Highlighted in red for immediate attention

Shows payouts that have failed after maximum retry attempts:

**Information displayed**:
- Organizer name and email (for contact)
- Event information
- Failure reason (from payment gateway)
- Amount and currency
- Number of attempts made
- Last attempt date

**Action required**: 
1. Review the failure reason
2. Contact the organizer to verify payment details
3. Manually retry the payout or resolve the issue
4. Update organizer payment information if needed

### 7. Top Earning Organizers

Ranked list of top 10 organizers by commission contribution:

**Shows**:
- Organizer ranking (1-10)
- Organizer name
- Total commission contributed to platform
- Total gross sales
- Number of transactions

**Use case**: 
- Identify high-value organizers
- Recognize top performers
- Prioritize support for key accounts

### 8. Commission Report Generation

Generate custom commission reports for specific date ranges:

**Features**:
- Select custom start and end dates
- Comprehensive report including:
  - Total gross sales and commission
  - Commission breakdown by plan
  - Total payouts and refunds
  - Escrow balance snapshot
  - Transaction and organizer counts
  - Processing fees

**Use case**: 
- Monthly/quarterly financial reporting
- Tax documentation
- Investor reporting
- Performance analysis

## Understanding Commission Rates

The platform uses tiered commission rates based on organizer subscription plans:

| Plan | Commission Rate | Monthly Fee |
|------|----------------|-------------|
| Starter | 3.5% | Free |
| Professional | 2.9% | UGX 49,000 |
| Enterprise | 2.5% | UGX 149,000 |

**How it works**:
1. Customer purchases ticket for UGX 100,000
2. Platform calculates commission based on organizer's plan (e.g., 3.5% = UGX 3,500)
3. Payment processing fee is deducted (e.g., 2.9% = UGX 2,900)
4. Net amount goes to organizer (UGX 93,600)
5. Funds held in escrow until event completes
6. Payout processed 24-48 hours after event

## Escrow Lifecycle

Understanding the escrow flow:

```
Payment Received → HELD → Event Completes → RELEASED → Payout Processed → PAID_OUT
                     ↓
                  Cancelled
                     ↓
                  REFUNDED
```

**Status Definitions**:

1. **HELD**: 
   - Funds received from customer
   - Event hasn't occurred yet
   - Refunds are possible
   - Duration: Until event date + 24-48 hours

2. **RELEASED**:
   - Event has completed successfully
   - Funds ready for payout
   - Refunds no longer possible
   - Duration: Until payout is processed

3. **PAID_OUT**:
   - Funds successfully transferred to organizer
   - Transaction complete
   - Final state

4. **REFUNDED**:
   - Event was cancelled
   - Funds returned to customer
   - Commission reversed
   - Final state

## Monitoring Failed Payouts

Failed payouts require immediate attention. Common failure reasons:

### Invalid Payment Details
- **Symptom**: "Invalid account number" or "Account not found"
- **Solution**: Contact organizer to verify and update payment details
- **Action**: Update organizer's payment information in their profile

### Insufficient Balance
- **Symptom**: "Insufficient funds" or "Balance too low"
- **Solution**: Ensure platform account has sufficient balance for payouts
- **Action**: Top up platform payment gateway account

### Gateway Issues
- **Symptom**: "Gateway timeout" or "Service unavailable"
- **Solution**: Wait and retry, or contact payment gateway support
- **Action**: Monitor gateway status, retry after resolution

### Compliance Issues
- **Symptom**: "Account suspended" or "KYC required"
- **Solution**: Organizer needs to complete verification
- **Action**: Contact organizer to complete KYC/compliance requirements

## Best Practices

### Daily Monitoring
- Check failed payouts section daily
- Review pending payouts for delays
- Monitor escrow balance trends

### Weekly Review
- Analyze commission trends
- Review top organizers
- Check for unusual patterns

### Monthly Tasks
- Generate commission report for the month
- Reconcile escrow balances
- Review payout success rates
- Analyze commission by plan trends

### Quarterly Analysis
- Compare quarterly revenue trends
- Evaluate subscription tier performance
- Assess payout efficiency
- Plan for capacity and scaling

## Troubleshooting

### Dashboard Not Loading
1. Check internet connection
2. Refresh the page
3. Clear browser cache
4. Verify admin permissions
5. Check browser console for errors

### Data Appears Incorrect
1. Verify date range filters
2. Check for recent database updates
3. Refresh the page to get latest data
4. Contact technical support if issue persists

### Failed Payout Not Showing
1. Check if payout has reached maximum retry attempts (3)
2. Verify payout status in database
3. Check if payout was manually resolved
4. Review system logs for errors

## API Endpoints

For developers and integrations:

### Get Financial Analytics
```
GET /api/analytics/admin/financial
Authorization: Bearer {admin_token}
```

### Generate Commission Report
```
POST /api/analytics/admin/commission-report
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "startDate": "2024-01-01T00:00:00.000Z",
  "endDate": "2024-01-31T23:59:59.999Z"
}
```

## Security Considerations

- Dashboard is only accessible to admin and owner roles
- All financial data is transmitted over HTTPS
- API endpoints require valid JWT authentication
- Sensitive payment details are masked
- Audit logs track all financial data access

## Support

For issues or questions about the financial dashboard:
- Technical issues: Contact development team
- Financial discrepancies: Contact finance team
- Payout issues: Contact payment operations team

## Changelog

### Version 1.0 (Current)
- Initial release
- Financial summary cards
- Commission breakdown by plan and gateway
- Escrow balance monitoring
- Pending and failed payout management
- Top organizers ranking
- Monthly commission trends
- Commission report generation

### Planned Features
- Real-time updates via WebSocket
- Advanced filtering and search
- Export to CSV/PDF
- Interactive charts and graphs
- Automated email alerts for failed payouts
- Manual payout retry functionality
- Detailed transaction drill-down
