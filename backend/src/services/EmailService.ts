import nodemailer, { Transporter } from 'nodemailer';
import { db } from '../utils/db';
import {
  ticketConfirmationTemplate,
  welcomeTemplate,
  passwordResetTemplate,
  payoutConfirmationTemplate,
  refundConfirmationTemplate,
  adminPayoutFailedTemplate,
  subscriptionReminderTemplate,
  subscriptionExpiredTemplate,
  systemAlertTemplate,
  EmailTemplate
} from '../utils/emailTemplates';
import { getLogger } from '../utils/logger';

const log = getLogger('EmailService.ts');

export interface EmailOptions {
  to: string;
  subject: string;
  template: string;
  data: Record<string, any>;
}

export interface EmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

export class EmailService {
  private transporter: Transporter;
  private templates: Map<string, EmailTemplate>;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: false,
      auth: {
        user: process.env.SMTP_EMAIL,
        pass: process.env.SMTP_PASSWORD
      }
    });

    this.templates = new Map();
    this.loadTemplates();
  }

  private loadTemplates(): void {
    this.templates.set('ticket-confirmation', ticketConfirmationTemplate);
    this.templates.set('welcome', welcomeTemplate);
    this.templates.set('password-reset', passwordResetTemplate);
    this.templates.set('payout-confirmation', payoutConfirmationTemplate);
    this.templates.set('refund-confirmation', refundConfirmationTemplate);
    this.templates.set('admin-payout-failed', adminPayoutFailedTemplate);
    this.templates.set('subscription-reminder', subscriptionReminderTemplate);
    this.templates.set('subscription-expired', subscriptionExpiredTemplate);
    this.templates.set('system-alert', systemAlertTemplate);
  }

  async sendEmail(options: EmailOptions): Promise<EmailResult> {
    const maxRetries = 3;
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const template = this.templates.get(options.template);
        if (!template) {
          throw new Error(`Template ${options.template} not found`);
        }

        const html = this.renderTemplate(template, options.data);

        const info = await this.transporter.sendMail({
          from: `${process.env.FROM_NAME || 'Evince Events'} <${process.env.FROM_EMAIL || process.env.SMTP_EMAIL}>`,
          to: options.to,
          subject: options.subject,
          html: html
        });

        log.info(`Email sent successfully to ${options.to} (attempt ${attempt})`);

        return {
          success: true,
          messageId: info.messageId
        };
      } catch (error: any) {
        lastError = error;
        log.error(`Email send attempt ${attempt} failed`, { error: error.message });

        if (attempt < maxRetries) {
          const delayMs = Math.pow(2, attempt - 1) * 1000;
          log.info(`Retrying in ${delayMs}ms...`);
          await this.delay(delayMs);
        }
      }
    }

    await this.queueFailedEmail(options, (lastError as Error)?.message || 'Unknown error');

    return {
      success: false,
      error: (lastError as Error)?.message || 'Unknown error'
    };
  }

  private renderTemplate(template: EmailTemplate, data: Record<string, any>): string {
    let html: string;
    if (typeof template.html === 'function') {
      html = template.html(data);
    } else {
      html = template.html;

      Object.keys(data).forEach(key => {
        const placeholder = new RegExp(`{{${key}}}`, 'g');
        const value = data[key];
        const escapedValue = this.escapeHtml(String(value));
        html = html.replace(placeholder, escapedValue);
      });
    }

    return html;
  }

  private escapeHtml(text: string): string {
    const map: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
  }

  private async queueFailedEmail(options: EmailOptions, error: string): Promise<void> {
    try {
      await db.create('email_queue', {
        to_email: options.to,
        subject: options.subject,
        template: options.template,
        data: options.data,
        status: 'failed',
        attempts: 3,
        last_attempt: new Date().toISOString(),
        error: error
      });

      log.info(`Email queued for manual review: ${options.to}`);
    } catch (queueError: any) {
      log.error('Failed to queue email', { error: queueError.message });
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async getFailedEmails(limit: number = 50): Promise<any[]> {
    try {
      return await db.find('email_queue', { status: 'failed' }, {
        sort: { column: 'created_at', ascending: false },
        range: [0, limit - 1]
      });
    } catch (error: any) {
      log.error('Error fetching failed emails', { error: error.message });
      return [];
    }
  }

  async retryFailedEmail(emailId: string): Promise<EmailResult> {
    try {
      const queuedEmail = await db.findById<any>('email_queue', emailId);

      if (!queuedEmail) {
        return {
          success: false,
          error: 'Email not found in queue'
        };
      }

      const result = await this.sendEmail({
        to: queuedEmail.to_email,
        subject: queuedEmail.subject,
        template: queuedEmail.template,
        data: queuedEmail.data
      });

      if (result.success) {
        await db.update('email_queue', emailId, {
          status: 'sent',
          sent_at: new Date().toISOString()
        });
      }

      return result;
    } catch (error: any) {
      return {
        success: false,
        error: error.message
      };
    }
  }
}

export const emailService = new EmailService();
