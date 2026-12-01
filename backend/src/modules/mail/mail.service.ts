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
  private transporter: Transporter | null = null;
  private gmailClient: any = null;

  constructor() {
    this.initGmailClient();
    this.initSmtpTransporter();
  }

  private initGmailClient(): void {
    if (
      env.GMAIL_CLIENT_ID &&
      env.GMAIL_CLIENT_SECRET &&
      env.GMAIL_REFRESH_TOKEN
    ) {
      try {
        // Dynamically require to avoid loading all 300+ Google API type definitions during tsc compilation
        const { google } = require('googleapis');
        const oauth2Client = new google.auth.OAuth2(
          env.GMAIL_CLIENT_ID,
          env.GMAIL_CLIENT_SECRET,
        );

        oauth2Client.setCredentials({
          refresh_token: env.GMAIL_REFRESH_TOKEN,
        });

        this.gmailClient = google.gmail({
          version: 'v1',
          auth: oauth2Client,
        });

        this.logger.log('Gmail REST API (OAuth 2.0) initialized successfully.');
      } catch (err: any) {
        this.logger.error(
          `Failed to initialize Gmail OAuth2 client: ${err?.message || err}`,
        );
      }
    }
  }

  private initSmtpTransporter(): void {
    if (env.SMTP_USER && env.SMTP_PASSWORD) {
      this.transporter = createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT,
        secure: env.SMTP_SECURE,
        auth: {
          user: env.SMTP_USER,
          pass: env.SMTP_PASSWORD,
        },
        connectionTimeout: 10000, // 10 seconds
        greetingTimeout: 10000,
        socketTimeout: 15000,
      });
    }
  }

  private getGmailClient(): any {
    if (
      !this.gmailClient &&
      env.GMAIL_CLIENT_ID &&
      env.GMAIL_CLIENT_SECRET &&
      env.GMAIL_REFRESH_TOKEN
    ) {
      this.initGmailClient();
    }
    return this.gmailClient;
  }

  private getSmtpTransporter(): Transporter | null {
    if (!this.transporter && env.SMTP_USER && env.SMTP_PASSWORD) {
      this.initSmtpTransporter();
    }
    return this.transporter;
  }

  async sendVerificationEmail(
    email: string,
    token: string,
    name?: string,
    frontendBaseUrl?: string,
  ): Promise<boolean> {
    const baseUrl = (frontendBaseUrl || env.FRONTEND_URL).replace(/\/+$/, '');
    const verificationUrl = `${baseUrl}/verify-email?token=${encodeURIComponent(token)}`;

    const template = buildVerificationEmail({
      email,
      name,
      verificationUrl,
      expiresInHours: 24,
      frontendUrl: baseUrl,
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
    frontendBaseUrl?: string,
  ): Promise<boolean> {
    const baseUrl = (frontendBaseUrl || env.FRONTEND_URL).replace(/\/+$/, '');
    const resetUrl = `${baseUrl}/reset-password?token=${encodeURIComponent(token)}`;

    const template = buildPasswordResetEmail({
      email,
      name,
      resetUrl,
      expiresInMinutes: 60,
      frontendUrl: baseUrl,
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

  async sendContactEmail(payload: {
    name: string;
    email: string;
    phone?: string;
    message: string;
  }): Promise<boolean> {
    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
        <div style="background: #064e3b; padding: 24px; text-align: center;">
          <h1 style="color: #ffffff; margin: 0; font-size: 20px; font-weight: 800; letter-spacing: -0.5px;">Investra Support Desk</h1>
          <p style="color: #a7f3d0; margin: 6px 0 0; font-size: 13px;">New Contact Inbound Inquiry</p>
        </div>
        <div style="padding: 24px; color: #1e293b; line-height: 1.6;">
          <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin-bottom: 20px;">
            <p style="margin: 0 0 8px;"><strong>Sender Name:</strong> ${payload.name}</p>
            <p style="margin: 0 0 8px;"><strong>Email:</strong> <a href="mailto:${payload.email}" style="color: #064e3b; text-decoration: underline;">${payload.email}</a></p>
            ${payload.phone ? `<p style="margin: 0;"><strong>Phone:</strong> ${payload.phone}</p>` : ''}
          </div>
          <h3 style="font-size: 14px; text-transform: uppercase; color: #64748b; letter-spacing: 0.5px; margin: 0 0 8px;">Message:</h3>
          <div style="background: #ffffff; border-left: 4px solid #10b981; border: 1px solid #e2e8f0; border-left-width: 4px; border-radius: 8px; padding: 16px;">
            <p style="margin: 0; white-space: pre-wrap; font-size: 14px; color: #334155;">${payload.message}</p>
          </div>
          <p style="font-size: 11px; color: #94a3b8; margin: 24px 0 0; text-align: center;">
            This email was sent from the Investra Contact Support Form over secure HTTPS.
          </p>
        </div>
      </div>
    `;

    return this.send({
      to: 'sd.rakib36@gmail.com',
      subject: `[Investra Contact] New message from ${payload.name}`,
      text: `Name: ${payload.name}\nEmail: ${payload.email}\nPhone: ${payload.phone || 'N/A'}\n\nMessage:\n${payload.message}`,
      html,
    });
  }

  private async send(message: {
    to: string;
    subject: string;
    text: string;
    html: string;
  }): Promise<boolean> {
    const gmail = this.getGmailClient();
    if (gmail) {
      return this.sendViaGmailApi(message, gmail);
    }

    const smtp = this.getSmtpTransporter();
    if (smtp) {
      return this.sendViaSmtp(message, smtp);
    }

    this.logger.warn(
      `No email delivery credentials configured (Gmail REST API OAuth2 or SMTP). Skipped sending email to ${message.to}.`,
    );
    return false;
  }

  private async sendViaGmailApi(
    message: {
      to: string;
      subject: string;
      text: string;
      html: string;
    },
    gmail: any,
  ): Promise<boolean> {
    try {
      const senderEmail =
        env.GMAIL_USER ||
        (env.SMTP_FROM ? parseSender(env.SMTP_FROM).email : '');
      const from =
        env.SMTP_FROM ||
        (senderEmail ? `Investra <${senderEmail}>` : 'Investra');

      const raw = this.buildMimeMessage({
        from,
        to: message.to,
        subject: message.subject,
        text: message.text,
        html: message.html,
      });

      await gmail.users.messages.send({
        userId: env.GMAIL_USER || 'me',
        requestBody: { raw },
      });

      this.logger.log(
        `Email successfully sent to ${message.to} via Gmail REST API`,
      );
      return true;
    } catch (error: any) {
      // Sanitize error message to prevent leaking any tokens/credentials in logs
      const safeErrorMsg =
        error?.response?.data?.error?.message ||
        error?.message ||
        'Unknown Gmail API error';

      this.logger.error(
        `Unable to send email to ${message.to} via Gmail REST API: ${safeErrorMsg}`,
      );

      // Attempt fallback to SMTP if configured
      const smtp = this.getSmtpTransporter();
      if (smtp) {
        this.logger.warn(
          `Attempting fallback to SMTP for email to ${message.to}...`,
        );
        return this.sendViaSmtp(message, smtp);
      }

      return false;
    }
  }

  private buildMimeMessage(params: {
    from: string;
    to: string;
    subject: string;
    text?: string;
    html?: string;
  }): string {
    const boundary = `====boundary_${Date.now()}_${Math.random().toString(36).substring(2)}====`;
    const subjectEncoded = `=?UTF-8?B?${Buffer.from(params.subject, 'utf-8').toString('base64')}?=`;

    const headers: string[] = [
      `From: ${params.from}`,
      `To: ${params.to}`,
      `Subject: ${subjectEncoded}`,
      'MIME-Version: 1.0',
    ];

    let body = '';

    if (params.html) {
      headers.push(
        `Content-Type: multipart/alternative; boundary="${boundary}"`,
      );

      const parts: string[] = [];
      if (params.text) {
        parts.push(
          `--${boundary}`,
          'Content-Type: text/plain; charset="UTF-8"',
          'Content-Transfer-Encoding: base64',
          '',
          Buffer.from(params.text, 'utf-8').toString('base64'),
        );
      }

      parts.push(
        `--${boundary}`,
        'Content-Type: text/html; charset="UTF-8"',
        'Content-Transfer-Encoding: base64',
        '',
        Buffer.from(params.html, 'utf-8').toString('base64'),
        `--${boundary}--`,
      );

      body = parts.join('\r\n');
    } else {
      headers.push('Content-Type: text/plain; charset="UTF-8"');
      headers.push('Content-Transfer-Encoding: base64');
      body = Buffer.from(params.text || '', 'utf-8').toString('base64');
    }

    const emailRaw = `${headers.join('\r\n')}\r\n\r\n${body}`;

    return Buffer.from(emailRaw, 'utf-8')
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  }

  private async sendViaSmtp(
    message: {
      to: string;
      subject: string;
      text: string;
      html: string;
    },
    transporter: Transporter,
  ): Promise<boolean> {
    try {
      await transporter.sendMail({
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
            `Please configure GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, and GMAIL_REFRESH_TOKEN in your Render environment variables to send emails via Gmail REST API over HTTPS (Port 443).`,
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
