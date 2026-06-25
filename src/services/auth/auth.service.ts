import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import {
  AuthProvider,
  User,
  UserSession,
} from '../../../prisma/generated/client';
import { UserRepository } from '../../repositories/user-repository';
import { UserSessionRepository } from '../../repositories/user-session-repository';
import { JWT_REFRESH_EXPIRES_IN_DAYS } from '../../main';
import {
  SessionContext,
  toSessionFingerprint,
} from '../../shared/utils/session-context.util';
import { generateRefreshToken, hashToken } from '../../shared/utils/token.util';
import { AuthResponseDto } from './dto/auth-response.dto';
import { LocalSignupDto } from './dto/local-signup.dto';
import { LoginDto } from './dto/login.dto';
import { ResolveSessionDto } from './dto/resolve-session.dto';

interface JwtPayload {
  sub: number;
  email: string;
  sessionId: number;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly userSessionRepository: UserSessionRepository,
    private readonly jwtService: JwtService
  ) {}

  async signupLocal(
    dto: LocalSignupDto,
    context: SessionContext
  ): Promise<AuthResponseDto> {
    const existingUser = await this.userRepository.findByEmail(dto.email);
    if (existingUser) {
      throw new ConflictException('An account with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 12);
    const user = await this.userRepository.create({
      fullName: dto.fullName,
      email: dto.email,
      password: hashedPassword,
      provider: AuthProvider.LOCAL,
      isEmailVerified: false,
    });

    return this.establishSession(user, context);
  }

  async loginLocal(
    dto: LoginDto,
    context: SessionContext
  ): Promise<AuthResponseDto> {
    const user = await this.userRepository.findByEmail(dto.email);
    if (!user || user.provider !== AuthProvider.LOCAL || !user.password) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return this.establishSession(user, context);
  }

  async resolveSession(
    dto: ResolveSessionDto,
    context: SessionContext
  ): Promise<AuthResponseDto> {
    if (dto.refreshToken) {
      return this.resolveByRefreshToken(dto.refreshToken);
    }

    if (!dto.email) {
      throw new BadRequestException(
        'Provide either refreshToken or email with device context'
      );
    }

    const user = await this.userRepository.findByEmail(dto.email);
    if (!user) {
      throw new UnauthorizedException('No active session found for this user');
    }

    const fingerprint = toSessionFingerprint(context);
    if (!fingerprint.device && !fingerprint.browser && !fingerprint.os) {
      throw new BadRequestException(
        'Device context is required when resolving a session without refreshToken'
      );
    }

    const existingSession =
      await this.userSessionRepository.findActiveByUserAndFingerprint(
        user.id,
        fingerprint
      );

    if (!existingSession) {
      throw new UnauthorizedException(
        'No valid session found for this device. Please sign in again.'
      );
    }

    return this.issueTokensForSession(user, existingSession, true);
  }

  async logout(refreshToken: string): Promise<{ message: string }> {
    const session = await this.userSessionRepository.findActiveByToken(
      hashToken(refreshToken)
    );

    if (!session) {
      throw new UnauthorizedException('Session is invalid or already expired');
    }

    await this.userSessionRepository.revoke(session.id);
    return { message: 'Logged out successfully' };
  }

  private async establishSession(
    user: User,
    context: SessionContext
  ): Promise<AuthResponseDto> {
    const fingerprint = toSessionFingerprint(context);
    const existingSession =
      await this.userSessionRepository.findActiveByUserAndFingerprint(
        user.id,
        fingerprint
      );

    if (existingSession) {
      return this.issueTokensForSession(user, existingSession, true);
    }

    return this.createFreshSession(user, context);
  }

  private async resolveByRefreshToken(
    refreshToken: string
  ): Promise<AuthResponseDto> {
    const session = await this.userSessionRepository.findActiveByToken(
      hashToken(refreshToken)
    );

    if (!session) {
      throw new UnauthorizedException('Refresh token is invalid or expired');
    }

    const user = await this.userRepository.findById(session.userId);
    if (!user) {
      throw new UnauthorizedException('User no longer exists');
    }

    return this.issueTokensForSession(user, session, true);
  }

  private async createFreshSession(
    user: User,
    context: SessionContext
  ): Promise<AuthResponseDto> {
    const refreshToken = generateRefreshToken();
    const expiresAt = this.getRefreshExpirationDate();

    const session = await this.userSessionRepository.create({
      token: hashToken(refreshToken),
      device: context.device,
      browser: context.browser,
      os: context.os,
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
      location: context.location,
      expiresAt,
      userId: user.id,
    });

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      sessionId: session.id,
    } satisfies JwtPayload);

    return {
      accessToken,
      refreshToken,
      expiresAt: expiresAt.toISOString(),
      sessionReused: false,
      user: this.toAuthUser(user),
    };
  }

  private async issueTokensForSession(
    user: User,
    session: UserSession,
    sessionReused: boolean
  ): Promise<AuthResponseDto> {
    const refreshToken = generateRefreshToken();
    const expiresAt = this.getRefreshExpirationDate();

    await this.userSessionRepository.rotateToken(
      session.id,
      hashToken(refreshToken),
      expiresAt
    );

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      sessionId: session.id,
    } satisfies JwtPayload);

    return {
      accessToken,
      refreshToken,
      expiresAt: expiresAt.toISOString(),
      sessionReused,
      user: this.toAuthUser(user),
    };
  }

  private getRefreshExpirationDate(): Date {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + JWT_REFRESH_EXPIRES_IN_DAYS);
    return expiresAt;
  }

  private toAuthUser(user: User): AuthResponseDto['user'] {
    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      photo: user.photo,
      provider: user.provider,
      isEmailVerified: user.isEmailVerified,
    };
  }
}
