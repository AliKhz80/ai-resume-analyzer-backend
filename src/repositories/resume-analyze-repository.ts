import { Injectable } from '@nestjs/common';
import { ResumeAnalyze } from '../../prisma/generated/client';
import { PrismaService } from '../shared/prisma/prisma.service';

@Injectable()
export class ResumeAnalyzeRepository {
  constructor(private prisma: PrismaService) {}

  async create(
    data: Parameters<PrismaService['resumeAnalyze']['create']>[0]['data'],
  ): Promise<ResumeAnalyze> {
    return this.prisma.resumeAnalyze.create({ data });
  }

  async findById(id: number): Promise<ResumeAnalyze | null> {
    return this.prisma.resumeAnalyze.findUnique({ where: { id } });
  }

  async findByUserId(userId: number): Promise<ResumeAnalyze[]> {
    return this.prisma.resumeAnalyze.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByResumeId(userResumeId: number): Promise<ResumeAnalyze[]> {
    return this.prisma.resumeAnalyze.findMany({
      where: { userResumeId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async delete(id: number): Promise<ResumeAnalyze> {
    return this.prisma.resumeAnalyze.delete({ where: { id } });
  }
}
