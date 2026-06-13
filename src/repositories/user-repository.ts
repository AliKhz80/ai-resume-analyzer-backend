import {
  AuthProvider,
  PrismaClient,
  User,
} from '../../prisma/generated/client';

export class UserRepository {
  constructor(private prisma: PrismaClient) {}

  async create(
    data: Parameters<PrismaClient['user']['create']>[0]['data'],
  ): Promise<User> {
    return this.prisma.user.create({ data });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  //Google (OAuth)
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
}
