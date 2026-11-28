import { Test, TestingModule } from '@nestjs/testing';
import { MailService } from './mail.service';
import { env } from '../../common/config/env.config';

describe('MailService', () => {
  let service: MailService;
  const originalFetch = global.fetch;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [MailService],
    }).compile();

    service = module.get<MailService>(MailService);
  });

  afterEach(() => {
    global.fetch = originalFetch;
    delete (env as any).RESEND_API_KEY;
    delete (env as any).BREVO_API_KEY;
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should send email via Resend API when RESEND_API_KEY is configured', async () => {
    (env as any).RESEND_API_KEY = 're_test_key_123';
    const mockFetch = jest.fn().mockResolvedValue({
      ok: true,
      json: jest.fn().mockResolvedValue({ id: 'resend-123' }),
    });
    global.fetch = mockFetch as any;

    const result = await service.sendVerificationEmail('test@example.com', 'test-token', 'Test User');

    expect(result).toBe(true);
    expect(mockFetch).toHaveBeenCalledWith(
      'https://api.resend.com/emails',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          Authorization: 'Bearer re_test_key_123',
        }),
      }),
    );
  });

  it('should send email via Brevo API when BREVO_API_KEY is configured', async () => {
    (env as any).BREVO_API_KEY = 'xkeysib-test-123';
    const mockFetch = jest.fn().mockResolvedValue({
      ok: true,
      json: jest.fn().mockResolvedValue({ messageId: 'brevo-123' }),
    });
    global.fetch = mockFetch as any;

    const result = await service.sendPasswordResetEmail('test@example.com', 'reset-token', 'Test User');

    expect(result).toBe(true);
    expect(mockFetch).toHaveBeenCalledWith(
      'https://api.brevo.com/v3/smtp/email',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          'api-key': 'xkeysib-test-123',
        }),
      }),
    );
  });

  it('should handle Resend API failure gracefully', async () => {
    (env as any).RESEND_API_KEY = 're_test_key_123';
    const mockFetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 400,
      text: jest.fn().mockResolvedValue('Domain not verified'),
    });
    global.fetch = mockFetch as any;

    const result = await service.sendVerificationEmail('test@example.com', 'test-token');

    expect(result).toBe(false);
  });

  it('should handle network fetch error gracefully', async () => {
    (env as any).RESEND_API_KEY = 're_test_key_123';
    global.fetch = jest.fn().mockRejectedValue(new Error('Network error')) as any;

    const result = await service.sendVerificationEmail('test@example.com', 'test-token');

    expect(result).toBe(false);
  });
});
