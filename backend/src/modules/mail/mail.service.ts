import {
  Injectable,
  Logger,
} from '@nestjs/common';
import { createTransport, Transporter } from 'nodemailer';
import { env } from '../../common/config/env.config';
import {
  buildVerificationEmail,
  buildPasswordResetEmail,
  buildPasswordChangedEmail,
  buildSessionBookingEmail,
  buildGeneralNotificationEmail,
} from './templates';

function parseSender(fromStr: string): { name: string; email: string } {
  const trimmed = fromStr.trim();
  const match = trimmed.match(/^(?:(?:"?([^"]*)"?\s)?(?:<(.+)>)|(.+))$/);
  if (match) {
    const name = match[1]?.trim() || 'Investra';
    const email = match[2]?.trim() || match[3]?.trim() || trimmed;
    return { name, email };
  }
  return { name: 'Investra', email: trimmed };
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly transporter: Transporter;

  constructor() {
    this.transporter = createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      auth:
        env.SMTP_USER && env.SMTP_PASSWORD
          ? {
              user: env.SMTP_USER,
              pass: env.SMTP_PASSWORD,
            }
          : undefined,
      connectionTimeout: 10000, // 10 seconds
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });
  }

  async sendVerificationEmail(
    email: string,
    token: string,
    name?: string,
  ): Promise<boolean> {
    const verificationUrl = `${env.FRONTEND_URL}/verify-email?token=${encodeURIComponent(token)}`;

    const template = buildVerificationEmail({
      email,
      name,
      verificationUrl,
      expiresInHours: 24,
      frontendUrl: env.FRONTEND_URL,
    });

    return this.send({
      to: email,
      subject: template.subject,
      text: template.text,
      html: template.html,
    });
  }

  async sendPasswordResetEmail(
    email: string,
    token: string,
    name?: string,
  ): Promise<boolean> {
    const resetUrl = `${env.FRONTEND_URL}/reset-password?token=${encodeURIComponent(token)}`;

    const template = buildPasswordResetEmail({
      email,
      name,
      resetUrl,
      expiresInMinutes: 60,
      frontendUrl: env.FRONTEND_URL,
    });

    return this.send({
      to: email,
      subject: template.subject,
      text: template.text,
      html: template.html,
    });
  }

  async sendPasswordChangedEmail(
    email: string,
    name?: string,
  ): Promise<boolean> {
    const template = buildPasswordChangedEmail({
      email,
      name,
      timestamp: new Date().toUTCString(),
      frontendUrl: env.FRONTEND_URL,
    });

    return this.send({
      to: email,
      subject: template.subject,
      text: template.text,
      html: template.html,
    });
  }

  async sendSessionBookingEmails(payload: {
    clientEmail: string;
    clientName: string;
    consultantEmail: string;
    consultantName: string;
    topic: string;
    dateStr: string;
    timeStr: string;
    durationMinutes: number;
    meetingLink: string;
    meetingPlatform: string;
    amount: string;
  }): Promise<void> {
    const clientTemplate = buildSessionBookingEmail({
      recipientName: payload.clientName,
      isConsultant: false,
      clientName: payload.clientName,
      consultantName: payload.consultantName,
      topic: payload.topic,
      dateStr: payload.dateStr,
      timeStr: payload.timeStr,
      durationMinutes: payload.durationMinutes,
      meetingLink: payload.meetingLink,
      meetingPlatform: payload.meetingPlatform,
      amount: payload.amount,
      frontendUrl: env.FRONTEND_URL,
    });

    const consultantTemplate = buildSessionBookingEmail({
      recipientName: payload.consultantName,
      isConsultant: true,
      clientName: payload.clientName,
      consultantName: payload.consultantName,
      topic: payload.topic,
      dateStr: payload.dateStr,
      timeStr: payload.timeStr,
      durationMinutes: payload.durationMinutes,
      meetingLink: payload.meetingLink,
      meetingPlatform: payload.meetingPlatform,
      amount: payload.amount,
      frontendUrl: env.FRONTEND_URL,
    });

    await Promise.allSettled([
      this.send({
        to: payload.clientEmail,
        subject: clientTemplate.subject,
        text: clientTemplate.text,
        html: clientTemplate.html,
      }),
      this.send({
        to: payload.consultantEmail,
        subject: consultantTemplate.subject,
        text: consultantTemplate.text,
        html: consultantTemplate.html,
      }),
    ]);
  }

  async sendNotificationEmail(payload: {
    to: string;
    recipientName: string;
    title: string;
    message: string;
    actionUrl?: string;
    actionText?: string;
    category?: string;
  }): Promise<boolean> {
    const template = buildGeneralNotificationEmail({
      recipientName: payload.recipientName,
      title: payload.title,
      message: payload.message,
      actionUrl: payload.actionUrl,
      actionText: payload.actionText,
      category: payload.category,
      frontendUrl: env.FRONTEND_URL,
    });

    return this.send({
      to: payload.to,
      subject: template.subject,
      text: template.text,
      html: template.html,
    });
  }

  private async send(message: {
    to: string;
    subject: string;
    text: string;
    html: string;
  }): Promise<boolean> {
    if (env.RESEND_API_KEY) {
      return this.sendViaResend(message);
    }

    if (env.BREVO_API_KEY) {
      return this.sendViaBrevo(message);
    }

    if (!env.SMTP_USER || !env.SMTP_PASSWORD) {
      this.logger.warn(
        `Email service credentials not configured. Please provide RESEND_API_KEY, BREVO_API_KEY, or SMTP_USER/SMTP_PASSWORD. Skipped sending email to ${message.to}.`,
      );
      return false;
    }

    return this.sendViaSmtp(message);
  }

  private async sendViaResend(message: {
    to: string;
    subject: string;
    text: string;
    html: string;
  }): Promise<boolean> {
    try {
      const from = env.SMTP_FROM || 'Investra <onboarding@resend.dev>';
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: [message.to],
          subject: message.subject,
          text: message.text,
          html: message.html,
        }),
      });

      if (!res.ok) {
        const errorText = await res.text();
        this.logger.error(
          `Unable to send email to ${message.to} via Resend API [HTTP ${res.status}]: ${errorText}`,
        );
        return false;
      }

      this.logger.log(`Email successfully sent to ${message.to} via Resend API`);
      return true;
    } catch (error: any) {
      this.logger.error(
        `Unable to send email to ${message.to} via Resend API: ${error?.message || error}`,
      );
      return false;
    }
  }

  private async sendViaBrevo(message: {
    to: string;
    subject: string;
    text: string;
    html: string;
  }): Promise<boolean> {
    try {
      const fromStr =
        env.SMTP_FROM || env.SMTP_USER || 'Investra <support@investra.com>';
      const sender = parseSender(fromStr);

      const res = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': env.BREVO_API_KEY,
          'Content-Type': 'application/json',
          accept: 'application/json',
        },
        body: JSON.stringify({
          sender,
          to: [{ email: message.to }],
          subject: message.subject,
          htmlContent: message.html,
          textContent: message.text,
        }),
      });

      if (!res.ok) {
        const errorText = await res.text();
        this.logger.error(
          `Unable to send email to ${message.to} via Brevo API [HTTP ${res.status}]: ${errorText}`,
        );
        return false;
      }

      this.logger.log(`Email successfully sent to ${message.to} via Brevo API`);
      return true;
    } catch (error: any) {
      this.logger.error(
        `Unable to send email to ${message.to} via Brevo API: ${error?.message || error}`,
      );
      return false;
    }
  }

  private async sendViaSmtp(message: {
    to: string;
    subject: string;
    text: string;
    html: string;
  }): Promise<boolean> {
    try {
      await this.transporter.sendMail({
        from: env.SMTP_FROM || `Investra <${env.SMTP_USER}>`,
        ...message,
      });
      this.logger.log(`Email successfully sent to ${message.to} via SMTP`);
      return true;
    } catch (error: any) {
      const errMsg = error?.message || String(error);
      const isTimeout =
        error?.code === 'ETIMEDOUT' ||
        errMsg.toLowerCase().includes('timeout') ||
        error?.code === 'ECONNREFUSED';

      if (isTimeout) {
        this.logger.error(
          `Unable to send email to ${message.to}: ${errMsg}. ` +
            `[RENDER DETECTED] Render's Free Web Services block outbound SMTP ports (25, 465, 587). ` +
            `To send emails on Render, set RESEND_API_KEY (from https://resend.com) or BREVO_API_KEY (from https://brevo.com) in your Render environment variables to send over HTTPS (Port 443).`,
        );
      } else {
        this.logger.error(
          `Unable to send email to ${message.to}: ${errMsg}`,
        );
      }
      return false;
    }
  }
}
