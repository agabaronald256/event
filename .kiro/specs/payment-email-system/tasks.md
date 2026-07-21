# Implementation Plan

- [x] 1. Set up Flutterwave payment gateway integration and configuration





  - Install required dependencies (axios for Flutterwave API)
  - Create environment variable configuration for Flutterwave API keys (public, secret, webhook secret)
  - Set up webhook endpoint and signature verification
  - Configure test mode and live mode settings
  - _Requirements: 1.1, 2.1, 2.2, 5.1, 5.2_

- [ ]* 1.1 Write property test for webhook signature verification
  - **Property 13: Webhook signature verification**
  - **Validates: Requirements 5.1**

- [x] 2. Implement Flutterwave payment adapter





  - Create PaymentAdapter interface with initiate, verify, refund, and processWebhook methods
  - Implement FlutterwaveAdapter with Standard payment flow
  - Add support for mobile money (MTN, Airtel), cards, and bank transfers
  - Implement Flutterwave transfer API for payouts
  - _Requirements: 2.1, 2.2, 2.3_

- [ ]* 2.1 Write property test for payment adapter selection
  - **Property 1: Payment session creation**
  - **Validates: Requirements 1.1, 2.1**

- [ ]* 2.2 Write property test for gateway error handling
  - **Property 5: Gateway error handling**
  - **Validates: Requirements 2.5**

- [x] 3. Implement currency conversion service





  - Create CurrencyService with exchange rate fetching from external API
  - Implement rate caching with 24-hour expiry
  - Add convertAmount method with fallback rates
  - _Requirements: 1.2_

- [ ]* 3.1 Write property test for currency conversion accuracy
  - **Property 2: Currency conversion accuracy**
  - **Validates: Requirements 1.2**

- [x] 4. Create database models for payments and escrow



  - Enhance Order model with currency, exchange rate, and payment gateway fields
  - Create PaymentLog model for audit trail
  - Create EscrowTransaction model with status tracking
  - Create Payout model with retry logic fields
  - Add indexes for efficient queries
  - _Requirements: 11.2, 12.1, 12.2_

- [x] 5. Implement escrow service
  - Create EscrowService class with createEscrowTransaction method
  - Implement commission rate calculation based on subscription plan
  - Add releaseEscrowForEvent method for automatic release after event date
  - Implement createPayoutForEvent method
  - Add getOrganizerEarnings method for dashboard display
  - _Requirements: 11.1, 11.2, 11.3, 12.1, 12.2, 13.1, 13.2_

- [ ]* 5.1 Write property test for commission rate calculation
  - **Property 16: Commission rate by plan**
  - **Validates: Requirements 11.1, 11.3**

- [ ]* 5.2 Write property test for escrow creation
  - **Property 17: Escrow creation on payment**
  - **Validates: Requirements 11.2**

- [ ]* 5.3 Write property test for payout calculation
  - **Property 19: Payout calculation accuracy**
  - **Validates: Requirements 12.2**

- [x] 6. Implement payment service with verification and ticket creation



  - Create PaymentService class with initiatePayment method
  - Implement verifyAndCompletePayment with idempotency checks
  - Add ticket creation logic with QR code generation
  - Integrate with EscrowService to create escrow transactions
  - Implement order total calculation including commission
  - _Requirements: 1.1, 1.3, 1.4, 1.5, 11.4_

- [ ]* 6.1 Write property test for ticket creation after verification
  - **Property 3: Ticket creation only after verification**
  - **Validates: Requirements 1.4**

- [ ]* 6.2 Write property test for payment failure idempotency
  - **Property 4: Payment failure idempotency**
  - **Validates: Requirements 1.5**

- [ ]* 6.3 Write property test for order total calculation
  - **Property 18: Order total calculation**
  - **Validates: Requirements 11.4**

- [ ]* 6.4 Write property test for webhook idempotency
  - **Property 15: Webhook idempotency**
  - **Validates: Requirements 5.3, 5.4**

- [x] 7. Implement email service with templates and retry logic





  - Create EmailService class with sendEmail method
  - Implement email template loading and rendering
  - Add retry logic with exponential backoff (1s, 2s, 4s)
  - Create EmailQueue model for failed emails
  - Implement email templates: ticket-confirmation, welcome, password-reset, payout-confirmation
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 6.1, 6.2, 6.3, 6.4, 6.5_

- [ ]* 7.1 Write property test for email content completeness
  - **Property 6: Email content completeness**
  - **Validates: Requirements 3.2**

- [ ]* 7.2 Write property test for email retry logic
  - **Property 7: Email retry with exponential backoff**
  - **Validates: Requirements 3.3**

- [ ]* 7.3 Write property test for email failure queue
  - **Property 8: Email failure queue**
  - **Validates: Requirements 3.4**

- [x] 8. Implement refund processing












  - Add refund method to PaymentService
  - Implement authorization checks for refund requests
  - Add ticket cancellation logic
  - Integrate with payment gateway refund APIs
  - Implement partial refund support
  - Update escrow transactions on refund
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

- [ ]* 8.1 Write property test for refund authorization
  - **Property 10: Refund authorization**
  - **Validates: Requirements 4.1**

- [ ]* 8.2 Write property test for refund side effects
  - **Property 11: Refund side effects**
  - **Validates: Requirements 4.3**

- [ ]* 8.3 Write property test for partial refund calculation
  - **Property 12: Partial refund calculation**
  - **Validates: Requirements 4.5**

- [x] 9. Create subscription management models and service





  - Create Subscription model with plan, status, and billing fields
  - Define PlanLimits configuration object
  - Create SubscriptionService class
  - Implement createSubscription with trial period logic
  - Add checkPlanLimit method for feature and quota enforcement
  - Implement upgradePlan with prorated billing
  - Implement downgradePlan with end-of-period scheduling
  - _Requirements: 16.1, 16.2, 16.3, 17.1, 17.2, 17.3, 18.1, 19.1, 19.2, 20.1_

- [ ]* 9.1 Write property test for ticket limit enforcement
  - **Property 21: Ticket limit enforcement**
  - **Validates: Requirements 16.1, 16.2, 16.3, 16.4**

- [ ]* 9.2 Write property test for feature access by plan
  - **Property 22: Feature access by plan**
  - **Validates: Requirements 17.1, 17.2, 17.3**

- [ ]* 9.3 Write property test for immediate feature access on upgrade
  - **Property 23: Immediate feature access on upgrade**
  - **Validates: Requirements 17.4**

- [ ]* 9.4 Write property test for data preservation on downgrade
  - **Property 24: Data preservation on downgrade**
  - **Validates: Requirements 17.5**

- [x] 10. Implement plan enforcement middleware












  - Create checkEventCreationLimit middleware
  - Create checkFeatureAccess middleware factory
  - Add middleware to event creation routes
  - Add middleware to feature-specific routes (analytics, branding, API)
  - _Requirements: 16.4, 16.5, 17.1, 17.2, 17.3_

- [x] 11. Implement payout processing with retry logic





  - Add processPayoutAsync method to EscrowService
  - Implement executePayoutTransfer with Flutterwave/Stripe integration
  - Add retry logic with 3 attempts
  - Implement payout confirmation emails
  - Add admin notification for failed payouts
  - Update escrow transaction status on payout completion
  - _Requirements: 12.3, 12.4, 12.5_

- [ ]* 11.1 Write property test for payout retry logic
  - **Property 20: Payout retry logic**
  - **Validates: Requirements 12.5**

- [x] 12. Create commission reporting service





  - Create CommissionReport model
  - Implement CommissionReportingService class
  - Add generateCommissionReport method with period filtering
  - Implement getPlatformFinancialSummary method
  - Add commission breakdown by plan and gateway
  - _Requirements: 14.1, 14.2, 14.3, 14.4, 14.5_

- [x] 13. Implement API controllers and routes





  - Create PaymentController with initiate, verify, and refund endpoints
  - Create WebhookController for Flutterwave webhooks
  - Create SubscriptionController for plan management
  - Create PayoutController for organizer payout views
  - Add authentication and authorization middleware
  - _Requirements: 1.1, 1.3, 4.1, 5.1, 5.2, 19.1, 19.2_

- [ ]* 13.1 Write integration tests for payment flow
  - Test complete flow from initiation to ticket creation
  - Test webhook processing with test payloads
  - Test refund processing

- [x] 14. Implement automated cron jobs





  - Create job to release escrow 24-48 hours after event date
  - Create job to process pending payouts every 6 hours
  - Create job to send subscription payment reminders 7 days before expiry
  - Create job to handle subscription expiry
  - Create job to generate daily commission reports
  - _Requirements: 12.1, 15.5, 18.2, 18.3_

- [x] 15. Create frontend payment integration




  - Update checkout page to display currency selection
  - Add pricing breakdown display (ticket price + platform fee + total)
  - Implement payment redirect handling
  - Create payment success/failure pages
  - Add payment status polling
  - _Requirements: 1.2, 1.3, 8.1, 8.2, 8.3, 8.4, 11.5_

- [x] 16. Create organizer earnings dashboard








  - Display total gross sales, commission, and net earnings
  - Show pending (in escrow), available, and paid out amounts
  - Add payout history table
  - Implement downloadable payout reports
  - Show earnings breakdown by event
  - _Requirements: 13.1, 13.2, 13.3, 13.4, 13.5_

- [x] 17. Create admin financial dashboard





  - Display total platform commission revenue
  - Show commission breakdown by plan and gateway
  - Add escrow balance monitoring
  - Display pending payouts
  - Implement commission report generation
  - Add failed payout alerts
  - _Requirements: 14.1, 14.2, 14.3, 14.4, 14.5_

- [x] 18. Implement subscription management UI





  - Create plan selection page with feature comparison
  - Add upgrade/downgrade flow with prorated billing display
  - Implement trial period countdown display
  - Add subscription status and renewal date display
  - Create payment method management
  - _Requirements: 19.1, 19.2, 19.3, 19.4, 19.5, 20.1, 20.2_

- [x] 19. Add security enhancements





  - Implement rate limiting on payment endpoints
  - Add CSRF protection for payment forms
  - Implement webhook signature verification
  - Add audit logging for all financial transactions
  - Implement PCI compliance measures (no card data storage)
  - _Requirements: 5.1, 5.2, 9.5, 10.1, 10.2, 10.3, 10.4, 10.5_

- [ ]* 19.1 Write property test for invalid webhook rejection
  - **Property 14: Invalid webhook rejection**
  - **Validates: Requirements 5.2**

- [x] 20. Checkpoint - Ensure all tests pass





  - Ensure all tests pass, ask the user if questions arise.

- [x] 21. Create email templates with branding





  - Design responsive email templates with Evince Events branding
  - Create ticket confirmation template with QR code display
  - Create payout confirmation template
  - Create subscription reminder templates
  - Create refund confirmation template
  - Test templates across email clients
  - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5_

- [x] 22. Implement monitoring and alerting





  - Add error tracking for payment failures
  - Implement alerts for webhook processing failures
  - Add monitoring for payout processing
  - Create alerts for subscription expiry
  - Add dashboard for payment gateway health
  - _Requirements: 9.1, 9.2, 9.3, 9.4_

- [ ]* 22.1 Write integration tests for error scenarios
  - Test payment gateway failures
  - Test email delivery failures
  - Test payout failures

- [x] 23. Documentation and deployment preparation








  - Document payment gateway setup instructions
  - Create API documentation for payment endpoints
  - Document subscription plan configuration
  - Create runbook for handling failed payouts
  - Document escrow and commission system
  - Add environment variable documentation

- [x] 24. Final checkpoint - Ensure all tests pass





  - Ensure all tests pass, ask the user if questions arise.
