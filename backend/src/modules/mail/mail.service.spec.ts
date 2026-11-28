import { Test, TestingModule } from '@nestjs/testing';
import { MailService } from './mail.service';
import { env } from '../../common/config/env.config';
import { google } from 'googleapis';

jest.mock('googleapis', () => {
  const mockSend = jest.fn();
  const mockSetCredentials = jest.fn();
  const mockOAuth2 = jest.fn().mockImplementation(() => ({
    setCredentials: mockSetCredentials,
  }));

  return {
    google: {
      auth: {
        OAuth2: mockOAuth2,
      },
      gmail: jest.fn().mockReturnValue({
        users: {
          messages: {
            send: mockSend,
          },
        },
      }),
    },
    __mockSend: mockSend,
    __mockSetCredentials: mockSetCredentials,
    __mockOAuth2: mockOAuth2,
  };
});

describe('MailService', () => {
  let service: MailService;
  const { __mockSend, __mockSetCredentials, __mockOAuth2 } = require('googleapis');

  beforeEach(async () => {
    jest.clearAllMocks();
    delete (env as any).GMAIL_CLIENT_ID;
    delete (env as any).GMAIL_CLIENT_SECRET;
    delete (env as any).GMAIL_REFRESH_TOKEN;
    delete (env as any).GMAIL_USER;
    delete (env as any).SMTP_USER;
    delete (env as any).SMTP_PASSWORD;

    const module: TestingModule = await Test.createTestingModule({
      providers: [MailService],
    }).compile();

    service = module.get<MailService>(MailService);
  });

  afterEach(() => {
    delete (env as any).GMAIL_CLIENT_ID;
    delete (env as any).GMAIL_CLIENT_SECRET;
    delete (env as any).GMAIL_REFRESH_TOKEN;
    delete (env as any).GMAIL_USER;
    delete (env as any).SMTP_USER;
    delete (env as any).SMTP_PASSWORD;
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should send verification email via Gmail REST API when OAuth credentials are set', async () => {
    (env as any).GMAIL_CLIENT_ID = 'test-client-id';
    (env as any).GMAIL_CLIENT_SECRET = 'test-client-secret';
    (env as any).GMAIL_REFRESH_TOKEN = 'test-refresh-token';
    (env as any).GMAIL_USER = 'sender@gmail.com';

    __mockSend.mockResolvedValueOnce({ data: { id: 'msg-123' } });

    // Recreate service with env set
    const module: TestingModule = await Test.createTestingModule({
      providers: [MailService],
    }).compile();
    const activeService = module.get<MailService>(MailService);

    const result = await activeService.sendVerificationEmail('recipient@example.com', 'sample-token', 'Recipient');

    expect(result).toBe(true);
    expect(__mockOAuth2).toHaveBeenCalledWith('test-client-id', 'test-client-secret');
    expect(__mockSetCredentials).toHaveBeenCalledWith({ refresh_token: 'test-refresh-token' });
    expect(__mockSend).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'sender@gmail.com',
        requestBody: expect.objectContaining({
          raw: expect.any(String),
        }),
      }),
    );
  });

  it('should send password reset email via Gmail REST API', async () => {
    (env as any).GMAIL_CLIENT_ID = 'test-client-id';
    (env as any).GMAIL_CLIENT_SECRET = 'test-client-secret';
    (env as any).GMAIL_REFRESH_TOKEN = 'test-refresh-token';

    __mockSend.mockResolvedValueOnce({ data: { id: 'msg-456' } });

    const module: TestingModule = await Test.createTestingModule({
      providers: [MailService],
    }).compile();
    const activeService = module.get<MailService>(MailService);

    const result = await activeService.sendPasswordResetEmail('recipient@example.com', 'reset-token', 'User');

    expect(result).toBe(true);
    expect(__mockSend).toHaveBeenCalledTimes(1);
  });

  it('should handle Gmail REST API errors safely without throwing unhandled exceptions', async () => {
    (env as any).GMAIL_CLIENT_ID = 'test-client-id';
    (env as any).GMAIL_CLIENT_SECRET = 'test-client-secret';
    (env as any).GMAIL_REFRESH_TOKEN = 'test-refresh-token';

    __mockSend.mockRejectedValueOnce({
      response: { data: { error: { message: 'Invalid Credentials' } } },
    });

    const module: TestingModule = await Test.createTestingModule({
      providers: [MailService],
    }).compile();
    const activeService = module.get<MailService>(MailService);

    const result = await activeService.sendVerificationEmail('recipient@example.com', 'sample-token');

    expect(result).toBe(false);
  });

  it('should fall back to SMTP when Gmail API fails and SMTP is configured', async () => {
    (env as any).GMAIL_CLIENT_ID = 'test-client-id';
    (env as any).GMAIL_CLIENT_SECRET = 'test-client-secret';
    (env as any).GMAIL_REFRESH_TOKEN = 'test-refresh-token';
    (env as any).SMTP_USER = 'smtp-user@gmail.com';
    (env as any).SMTP_PASSWORD = 'smtp-password';

    __mockSend.mockRejectedValueOnce(new Error('Gmail API network timeout'));

    const module: TestingModule = await Test.createTestingModule({
      providers: [MailService],
    }).compile();
    const activeService = module.get<MailService>(MailService);

    const mockSendMail = jest.fn().mockResolvedValueOnce({ messageId: 'smtp-123' });
    (activeService as any).transporter = { sendMail: mockSendMail };

    const result = await activeService.sendVerificationEmail('recipient@example.com', 'sample-token');

    expect(result).toBe(true);
    expect(mockSendMail).toHaveBeenCalled();
  });

  it('should return false if neither Gmail OAuth nor SMTP is configured', async () => {
    const result = await service.sendVerificationEmail('recipient@example.com', 'sample-token');
    expect(result).toBe(false);
  });
});
