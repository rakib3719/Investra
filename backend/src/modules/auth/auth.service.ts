import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { randomUUID } from 'crypto';
import { AccountStatus } from '@prisma/client';
import type { StringValue } from 'ms';
import { PrismaService } from '../../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { ResendVerificationDto } from './dto/resend-verification.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { UserRole } from '../../common/enums/user-role.enum';
import { env, isAllowedOrigin } from '../../common/config/env.config';
import { MailService } from '../mail/mail.service';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly mailService: MailService,
  ) {}

  /**
   * Registers a new user and creates the corresponding role-based profile inside a database transaction.
   */
  async register(dto: RegisterDto) {
    // 1. Prevent registering admin/sub-admin through public API
    if (dto.role === UserRole.ADMIN || dto.role === UserRole.SUB_ADMIN) {
      throw new ForbiddenException(
        'Admin roles cannot be registered through public registration API',
      );
    }

    // 2. Check if email already exists
    const email = dto.email.trim().toLowerCase();
    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });
    if (existingUser) {
      throw new ConflictException('A user with this email already exists');
    }

    // 3. Hash the password
    const hashedPassword = await bcrypt.hash(dto.password, env.BCRYPT_ROUNDS);

    // 4. Generate unique username
    const username = await this.generateUniqueUsername(
      dto.firstName,
      dto.lastName,
    );

    // 5. Use Prisma transaction to create user and profile
    const newUser = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          firstName: dto.firstName.trim(),
          lastName: dto.lastName.trim(),
          username,
          email,
          password: hashedPassword,
          role: dto.role,
          accountStatus: AccountStatus.PENDING, // default until email is verified
          image: dto.image,
          avatarMediaId: dto.avatarMediaId,
          coverImage: dto.coverImage,
          coverMediaId: dto.coverMediaId,
        },
      });

      // Claim and activate registration media files
      const mediaIdsToActivate = [dto.avatarMediaId, dto.coverMediaId].filter(
        (id): id is string => typeof id === 'string' && id.length > 0,
      );
      if (mediaIdsToActivate.length > 0) {
        await tx.mediaFile.updateMany({
          where: { id: { in: mediaIdsToActivate } },
          data: {
            uploadedById: user.id,
            status: 'ACTIVE',
            activatedAt: new Date(),
          },
        });
      }

      // Create role-specific profiles
      if (dto.role === UserRole.INVESTOR) {
        await tx.investorProfile.create({
          data: { userId: user.id },
        });
      } else if (dto.role === UserRole.ENTREPRENEUR) {
        await tx.entrepreneurProfile.create({
          data: { userId: user.id },
        });
      } else if (dto.role === UserRole.CONSULTANT) {
        await tx.consultantProfile.create({
          data: { userId: user.id },
        });
      }

      return user;
    });

    // Send verification email safely in background without blocking or breaking registration
    void this.sendVerificationEmail(newUser.id, newUser.email, newUser.firstName ?? undefined).catch((err) => {
      this.logger.error(
        `Failed to send verification email to ${newUser.email}: ${err?.message || err}`,
      );
    });

    return {
      message:
        'Registration successful. Check your email to verify your account.',
      user: this.withoutPassword(newUser),
    };
  }

  /**
   * Logs in a user, returning user details and a pair of JWT access and refresh tokens.
   */
  async login(dto: LoginDto) {
    // 1. Find user by email
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.trim().toLowerCase() },
      include: {
        subAdminProfile: {
          select: {
            permissions: true,
            department: true,
          },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // 2. Check password
    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // 3. Only a verified and active account may receive a session.
    if (!user.isEmailVerified || user.accountStatus === AccountStatus.PENDING) {
      throw new ForbiddenException(
        'Please verify your email address before signing in',
      );
    }

    if (user.accountStatus !== AccountStatus.ACTIVE) {
      throw new ForbiddenException(
        `Your account is currently ${user.accountStatus.toLowerCase()}`,
      );
    }

    // 4. Update last login time
    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    // 5. Generate tokens
    const tokens = await this.createSessionTokens(
      user.id,
      user.email,
      user.role,
      user.tokenVersion,
    );

    const { subAdminProfile, ...safeUser } = this.withoutPassword(user);

    return {
      user: {
        ...safeUser,
        permissions: subAdminProfile?.permissions ?? [],
        department: subAdminProfile?.department ?? null,
      },
      ...tokens,
    };
  }

  /**
   * Refreshes access token using a valid refresh token.
   */
  async refreshTokens(
    userId: string,
    sessionId: string,
    refreshToken: string,
    tokenVersion: number,
  ) {
    const session = await this.prisma.refreshSession.findUnique({
      where: { id: sessionId },
      include: { user: true },
    });

    if (
      !session ||
      session.userId !== userId ||
      session.revokedAt ||
      session.expiresAt <= new Date() ||
      session.user.tokenVersion !== tokenVersion ||
      !(await bcrypt.compare(refreshToken, session.tokenHash))
    ) {
      throw new UnauthorizedException('Refresh session is invalid or expired');
    }

    if (
      !session.user.isEmailVerified ||
      session.user.accountStatus !== AccountStatus.ACTIVE
    ) {
      throw new UnauthorizedException(
        'Your account is not eligible for a session',
      );
    }

    // Rotate the session: the current refresh token can be used exactly once.
    await this.prisma.refreshSession.update({
      where: { id: session.id },
      data: { revokedAt: new Date() },
    });

    const tokens = await this.createSessionTokens(
      session.user.id,
      session.user.email,
      session.user.role,
      session.user.tokenVersion,
    );

    return {
      message: 'Tokens refreshed successfully',
      ...tokens,
    };
  }

  /**
   * Verifies the email address using the signed token.
   */
  async verifyEmail(dto: VerifyEmailDto) {
    try {
      const payload = this.verifyActionToken(dto.token, 'email-verification');

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
      });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      if (user.isEmailVerified) {
        return { message: 'Email is already verified' };
      }

      if (payload.tokenVersion !== user.tokenVersion) {
        throw new BadRequestException('Verification link is no longer valid');
      }

      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          isEmailVerified: true,
          accountStatus:
            user.accountStatus === AccountStatus.PENDING
              ? AccountStatus.ACTIVE
              : user.accountStatus,
        },
      });

      return {
        message: 'Email verified successfully. Your account is now active.',
      };
    } catch {
      throw new BadRequestException('Invalid or expired verification token');
    }
  }

  /**
   * Initiates forgot password flow by generating a temporary password reset token.
   */
  async forgotPassword(dto: ForgotPasswordDto, clientOrigin?: string) {
    const normalizedEmail = dto.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    let frontendUrl = env.FRONTEND_URL;
    if (clientOrigin) {
      try {
        const parsed = new URL(clientOrigin).origin;
        if (isAllowedOrigin(parsed)) {
          frontendUrl = parsed;
        }
      } catch {
        // fallback to env.FRONTEND_URL
      }
    }

    if (user) {
      const resetToken = this.jwtService.sign(
        { sub: user.id, type: 'password-reset', tokenVersion: user.tokenVersion },
        { secret: env.JWT_SECRET, expiresIn: '1h' },
      );

      // Send asynchronously without blocking the user response
      void this.mailService
        .sendPasswordResetEmail(
          user.email,
          resetToken,
          user.firstName ?? undefined,
          frontendUrl,
        )
        .catch((err) => {
          this.logger.error(
            `Failed to send password reset email to ${user.email}: ${err?.message || err}`,
          );
        });
    }

    return {
      message:
        'If the email exists in our system, you will receive a reset link shortly.',
    };
  }

  /**
   * Resets password using a valid reset token.
   */
  async resetPassword(dto: ResetPasswordDto) {
    try {
      const payload = this.verifyActionToken(dto.token, 'password-reset');

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
      });

      if (!user || payload.tokenVersion !== user.tokenVersion) {
        throw new NotFoundException('User not found');
      }

      const hashedPassword = await bcrypt.hash(dto.newPassword, env.BCRYPT_ROUNDS);

      await this.prisma.user.update({
        where: { id: user.id },
        data: { password: hashedPassword, tokenVersion: { increment: 1 } },
      });

      await this.prisma.refreshSession.updateMany({
        where: { userId: user.id, revokedAt: null },
        data: { revokedAt: new Date() },
      });

      // Send password changed security alert
      void this.mailService.sendPasswordChangedEmail(user.email, user.firstName ?? undefined).catch((err) => {
        this.logger.error(
          `Failed to send password changed email to ${user.email}: ${err?.message || err}`,
        );
      });

      return {
        message: 'Password has been reset successfully. You can now login.',
      };
    } catch {
      throw new BadRequestException('Invalid or expired password reset token');
    }
  }

  async resendVerificationEmail(dto: ResendVerificationDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.trim().toLowerCase() },
    });

    if (user && !user.isEmailVerified) {
      void this.sendVerificationEmail(user.id, user.email, user.firstName ?? undefined).catch((err) => {
        this.logger.error(
          `Failed to resend verification email to ${user.email}: ${err?.message || err}`,
        );
      });
    }

    return {
      message: 'If the account needs verification, a new email has been sent.',
    };
  }

  async revokeRefreshSession(refreshToken?: string): Promise<void> {
    if (!refreshToken) {
      return;
    }

    try {
      const payload = this.jwtService.verify<{
        sub: string;
        sid: string;
        type: string;
      }>(refreshToken, { secret: env.JWT_SECRET });

      if (payload.type !== 'refresh' || !payload.sid) {
        return;
      }

      await this.prisma.refreshSession.updateMany({
        where: { id: payload.sid, userId: payload.sub, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    } catch {
      // Logout is idempotent. An expired/invalid cookie is still cleared by the controller.
    }
  }

  async verifyCurrentPassword(userId: string, currentPassword: string): Promise<{ isValid: boolean; message: string }> {
    if (!currentPassword || typeof currentPassword !== 'string') {
      throw new BadRequestException('Current password is required');
    }
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    const isValid = await bcrypt.compare(currentPassword, user.password);
    if (!isValid) {
      return { isValid: false, message: 'Current password does not match' };
    }
    return { isValid: true, message: 'Current password verified' };
  }

  async changePassword(userId: string, dto: ChangePasswordDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    // 1. Verify old password first!
    const currentPasswordValid = await bcrypt.compare(dto.currentPassword, user.password);
    if (!currentPasswordValid) {
      throw new UnauthorizedException('Current password is incorrect. Please verify your existing password and try again.');
    }

    // 2. Ensure new password is not identical to current password
    if (await bcrypt.compare(dto.newPassword, user.password)) {
      throw new BadRequestException('New password must be different from your current password.');
    }

    const hashedPassword = await bcrypt.hash(dto.newPassword, env.BCRYPT_ROUNDS);

    // 3. Atomically update password and increment tokenVersion (revokes old tokens)
    const [updatedUser] = await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: user.id },
        data: {
          password: hashedPassword,
          tokenVersion: { increment: 1 },
        },
        select: {
          id: true,
          email: true,
          role: true,
          tokenVersion: true,
        },
      }),
      this.prisma.refreshSession.updateMany({
        where: { userId: user.id, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
    ]);

    // 4. Generate fresh session tokens so the current user remains securely authenticated
    const tokens = await this.createSessionTokens(
      updatedUser.id,
      updatedUser.email,
      updatedUser.role,
      updatedUser.tokenVersion,
    );

    // 5. Send password changed security alert email asynchronously
    void this.mailService.sendPasswordChangedEmail(user.email, user.firstName ?? undefined).catch((err) => {
      this.logger.error(
        `Failed to send password changed email to ${user.email}: ${err?.message || err}`,
      );
    });

    return {
      success: true,
      message: 'Password changed successfully. Your credentials have been updated securely.',
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  // HELPER METHODS

  private async sendVerificationEmail(
    userId: string,
    email: string,
    name?: string,
  ): Promise<void> {
    const verificationToken = this.jwtService.sign(
      { sub: userId, type: 'email-verification', tokenVersion: await this.getTokenVersion(userId) },
      { secret: env.JWT_SECRET, expiresIn: '24h' },
    );

    await this.mailService.sendVerificationEmail(email, verificationToken, name);
  }

  private verifyActionToken(
    token: string,
    expectedType: 'email-verification' | 'password-reset',
  ): { sub: string; type: string; tokenVersion: number } {
    const payload: unknown = this.jwtService.verify(token, {
      secret: env.JWT_SECRET,
    });

    if (!this.isActionTokenPayload(payload) || payload.type !== expectedType) {
      throw new BadRequestException('Invalid token type');
    }

    return payload;
  }

  private isActionTokenPayload(
    payload: unknown,
  ): payload is { sub: string; type: string; tokenVersion: number } {
    return (
      typeof payload === 'object' &&
      payload !== null &&
      'sub' in payload &&
      typeof payload.sub === 'string' &&
      'type' in payload &&
      typeof payload.type === 'string' &&
      'tokenVersion' in payload &&
      typeof payload.tokenVersion === 'number'
    );
  }

  private async createSessionTokens(
    userId: string,
    email: string,
    role: string,
    tokenVersion: number,
  ) {
    const sessionId = randomUUID();
    const accessToken = this.jwtService.sign(
      { sub: userId, email, role, tokenVersion, type: 'access' },
      { secret: env.JWT_SECRET, expiresIn: env.JWT_ACCESS_EXPIRES_IN as StringValue },
    );

    const refreshToken = this.jwtService.sign(
      { sub: userId, email, role, sid: sessionId, tokenVersion, type: 'refresh' },
      {
        secret: env.JWT_SECRET,
        expiresIn: (env.JWT_EXPIRES_IN || '7d') as StringValue,
      },
    );

    await this.prisma.refreshSession.create({
      data: {
        id: sessionId,
        userId,
        tokenHash: await bcrypt.hash(refreshToken, 10),
        expiresAt: this.getRefreshExpirationDate(),
      },
    });

    return {
      accessToken,
      refreshToken,
    };
  }

  private getRefreshExpirationDate(): Date {
    const match = /^(\d+)([smhd])$/.exec(env.JWT_EXPIRES_IN);
    const amount = match ? Number(match[1]) : 7;
    const unit = match?.[2] ?? 'd';
    const multipliers: Record<string, number> = {
      s: 1000,
      m: 60_000,
      h: 3_600_000,
      d: 86_400_000,
    };
    const multiplier = multipliers[unit] ?? multipliers.d;

    return new Date(Date.now() + amount * multiplier);
  }

  private async getTokenVersion(userId: string): Promise<number> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { tokenVersion: true },
    });
    if (!user) throw new NotFoundException('User not found');
    return user.tokenVersion;
  }

  private async generateUniqueUsername(
    firstName: string,
    lastName: string,
  ): Promise<string> {
    const base = `${firstName.toLowerCase().replace(/[^a-z0-9]/g, '')}${lastName.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
    let username = base;
    let exists = await this.prisma.user.findUnique({ where: { username } });
    let counter = 1;

    while (exists) {
      username = `${base}${counter}`;
      exists = await this.prisma.user.findUnique({ where: { username } });
      counter++;
    }

    return username;
  }

  private withoutPassword<T extends { password: string }>(
    user: T,
  ): Omit<T, 'password'> {
    return Object.fromEntries(
      Object.entries(user).filter(([key]) => key !== 'password'),
    ) as Omit<T, 'password'>;
  }
}
