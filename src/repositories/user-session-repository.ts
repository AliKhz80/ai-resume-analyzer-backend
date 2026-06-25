import { Injectable } from '@nestjs/common';
import { UserSession } from '../../prisma/generated/client';
import { PrismaService } from '../shared/prisma/prisma.service';
import { SessionFingerprint } from '../shared/utils/session-context.util';

@Injectable()
export class UserSessionRepository {
  constructor(private prisma: PrismaService) {}

  async create(
    data: Parameters<PrismaService['userSession']['create']>[0]['data']
  ): Promise<UserSession> {
    return this.prisma.userSession.create({ data });
  }

  async findById(id: number): Promise<UserSession | null> {
    return this.prisma.userSession.findUnique({ where: { id } });
  }

  async findByToken(token: string): Promise<UserSession | null> {
    return this.prisma.userSession.findUnique({ where: { token } });
  }

  async findActiveByToken(token: string): Promise<UserSession | null> {
    return this.prisma.userSession.findFirst({
      where: {
        token,
        isRevoked: false,
        expiresAt: { gt: new Date() },
      },
    });
  }

  async findActiveByUserAndFingerprint(
    userId: number,
    fingerprint: SessionFingerprint
  ): Promise<UserSession | null> {
    return this.prisma.userSession.findFirst({
      where: {
        userId,
        isRevoked: false,
        expiresAt: { gt: new Date() },
        ...(fingerprint.device && { device: fingerprint.device }),
        ...(fingerprint.browser && { browser: fingerprint.browser }),
        ...(fingerprint.os && { os: fingerprint.os }),
        ...(fingerprint.ipAddress && { ipAddress: fingerprint.ipAddress }),
      },
      orderBy: { lastUsedAt: 'desc' },
    });
  }

  async findByUserId(userId: number): Promise<UserSession[]> {
    return this.prisma.userSession.findMany({
      where: { userId },
      orderBy: { lastUsedAt: 'desc' },
    });
  }

  async findActiveByUserId(userId: number): Promise<UserSession[]> {
    return this.prisma.userSession.findMany({
      where: {
        userId,
        isRevoked: false,
        expiresAt: { gt: new Date() },
      },
      orderBy: { lastUsedAt: 'desc' },
    });
  }

  async updateLastUsedAt(id: number): Promise<UserSession> {
    return this.prisma.userSession.update({
      where: { id },
      data: { lastUsedAt: new Date() },
    });
  }

  async rotateToken(
    id: number,
    hashedToken: string,
    expiresAt: Date
  ): Promise<UserSession> {
    return this.prisma.userSession.update({
      where: { id },
      data: {
        token: hashedToken,
        expiresAt,
        lastUsedAt: new Date(),
      },
    });
  }

  async revoke(id: number): Promise<UserSession> {
    return this.prisma.userSession.update({
      where: { id },
      data: {
        isRevoked: true,
        revokedAt: new Date(),
      },
    });
  }

  async revokeAllByUserId(userId: number): Promise<{ count: number }> {
    return this.prisma.userSession.updateMany({
      where: {
        userId,
        isRevoked: false,
      },
      data: {
        isRevoked: true,
        revokedAt: new Date(),
      },
    });
  }

  async deleteExpired(): Promise<{ count: number }> {
    return this.prisma.userSession.deleteMany({
      where: {
        OR: [{ expiresAt: { lt: new Date() } }, { isRevoked: true }],
      },
    });
  }

  async delete(id: number): Promise<UserSession> {
    return this.prisma.userSession.delete({ where: { id } });
  }
}
