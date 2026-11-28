import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ContactService } from './contact.service';
import { ContactSubmissionDto } from './dto/contact-submission.dto';

@ApiTags('Contact')
@Controller('contact')
export class ContactController {
  constructor(private readonly contactService: ContactService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Submit public contact form',
    description: 'Receives user inquiries from the contact support page and delivers notification to administrators.',
  })
  @ApiResponse({
    status: 200,
    description: 'Inquiry received successfully.',
  })
  async submit(@Body() dto: ContactSubmissionDto) {
    return this.contactService.submitContactForm(dto);
  }
}
