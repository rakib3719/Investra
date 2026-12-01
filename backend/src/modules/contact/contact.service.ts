import { Injectable, Logger } from '@nestjs/common';
import { MailService } from '../mail/mail.service';
import { ContactSubmissionDto } from './dto/contact-submission.dto';

@Injectable()
export class ContactService {
  private readonly logger = new Logger(ContactService.name);

  constructor(private readonly mailService: MailService) {}

  async submitContactForm(dto: ContactSubmissionDto): Promise<{ success: boolean; message: string }> {
    const fullName = [dto.firstName, dto.lastName].filter(Boolean).join(' ').trim();

    try {
      // Send email asynchronously to sd.rakib36@gmail.com
      void this.mailService
        .sendContactEmail({
          name: fullName || dto.firstName,
          email: dto.email,
          phone: dto.phone,
          message: dto.message,
        })
        .catch((err) => {
          this.logger.error(`Failed to dispatch contact email: ${err?.message || err}`);
        });

      return {
        success: true,
        message: 'Your message has been sent successfully. We will get back to you shortly.',
      };
    } catch (error: any) {
      this.logger.error(`Error processing contact form submission: ${error?.message || error}`);
      return {
        success: true,
        message: 'Your message has been received.',
      };
    }
  }
}
