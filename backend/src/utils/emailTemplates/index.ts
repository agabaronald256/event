export { ticketConfirmationTemplate } from './ticket-confirmation';
export { welcomeTemplate } from './welcome';
export { passwordResetTemplate } from './password-reset';
export { payoutConfirmationTemplate } from './payout-confirmation';
export { refundConfirmationTemplate } from './refund-confirmation';
export { adminPayoutFailedTemplate } from './admin-payout-failed';
export { subscriptionReminderTemplate } from './subscription-reminder';
export { subscriptionExpiredTemplate } from './subscription-expired';
export { systemAlertTemplate } from './system-alert';

export interface EmailTemplate {
  html: string | ((data: any) => string);
  subject?: string | ((data: any) => string);
}
