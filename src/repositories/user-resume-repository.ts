import { PrismaClient, UserResume } from '../../prisma/generated/client';

export class UserResumeRepository {
  constructor(private prisma: PrismaClient) {}

  async create(
    data: Parameters<PrismaClient['userResume']['create']>[0]['data'],
  ): Promise<UserResume> {
    return this.prisma.userResume.create({ data });
  }

  async findById(id: number): Promise<UserResume | null> {
    return this.prisma.userResume.findUnique({ where: { id } });
  }

  async findByUserId(userId: number): Promise<UserResume[]> {
    return this.prisma.userResume.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findWithAnalyses(id: number) {
    return this.prisma.userResume.findUnique({
      where: { id },
      include: {
        analyses: true,
      },
    });
  }

  async delete(id: number): Promise<UserResume> {
    return this.prisma.userResume.delete({ where: { id } });
  }
}
