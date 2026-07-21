import { getLogger } from './logger';
import nodemailer from 'nodemailer';

const log = getLogger('sendEmail.ts');

interface EmailOptions {
  email: string;
  subject: string;
  message: string;
  html?: string;
}

export const sendEmail = async (options: EmailOptions): Promise<void> => {
  // Create transporter
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_EMAIL,
      pass: process.env.SMTP_PASSWORD
    }
  });

  // Email options
  const mailOptions = {
    from: `${process.env.FROM_NAME || 'Evince Events'} <${process.env.FROM_EMAIL || process.env.SMTP_EMAIL}>`,
    to: options.email,
    subject: options.subject,
    text: options.message,
    html: options.html || `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #ea580c 0%, #dc2626 100%); padding: 20px; text-align: center;">
          <h1 style="color: white; margin: 0;">Evince Events</h1>
        </div>
        <div style="padding: 20px; background: #f9fafb;">
          <div style="background: white; padding: 30px; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
            ${options.message.replace(/\n/g, '<br>')}
          </div>
        </div>
        <div style="padding: 20px; text-align: center; color: #6b7280; font-size: 14px;">
          <p>© 2024 Evince Events. Made with ♥ in Uganda for the world.</p>
          <p>Starting in Uganda • Expanding Globally</p>
        </div>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    log.info('Email sent successfully to', { email: options.email });
  } catch (error) {
    log.error('Email sending failed', { error });
    throw new Error('Email could not be sent');
  }
};