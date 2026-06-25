import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './services/auth/auth.module';
import { PrismaModule } from './shared/prisma/prisma.module';
import { ResumeAnalyzeModule } from './services/resume-analyze/resume-analyze.module';

@Module({
  imports: [PrismaModule, AuthModule, ResumeAnalyzeModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
