import { Module } from '@nestjs/common';
import { ResumeAnalyzeService } from './resume-analyze.service';
import { ResumeAnalyzeController } from '../../controllers/resume-analyze/resume-analyze.controller';
import { RepositoriesModule } from '../../repositories/Repositories.module';
import { S3CloudModule } from '../../shared/s3-cloud/s3-cloud.module';
import { AiModule } from '../../shared/ai/ai.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    RepositoriesModule,
    S3CloudModule,
    AiModule,
    AuthModule,
  ],
  controllers: [ResumeAnalyzeController],
  providers: [ResumeAnalyzeService],
  exports: [ResumeAnalyzeService],
})
export class ResumeAnalyzeModule {}
