import { Injectable } from '@nestjs/common';
import {
  AuthProvider,
  User,
} from '../../prisma/generated/client';
import { PrismaService } from '../shared/prisma/prisma.service';

@Injectable()
export class UserRepository {
  constructor(private prisma: PrismaService) {}

  async create(
    data: Parameters<PrismaService['user']['create']>[0]['data'],
  ): Promise<User> {
    return this.prisma.user.create({ data });
  }

  async findById(id: number): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  async findByProvider(
    provider: AuthProvider,
    providerId: string,
  ): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { providerId, provider },
    });
  }

  async findWithDetails(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
      include: {
        resumes: true,
        analyses: true,
      },
    });
  }

  async update(
    id: number,
    data: Parameters<PrismaService['user']['update']>[0]['data'],
  ): Promise<User> {
    return this.prisma.user.update({ where: { id }, data });
  }
}
