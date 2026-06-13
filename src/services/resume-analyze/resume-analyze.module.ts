import { Module } from '@nestjs/common';
import { S3CloudModule } from '../../shared/services/s3-cloud/s3-cloud.module';
import { AiModule } from '../../shared/services/ai/ai.module';

@Module({
  imports: [S3CloudModule, AiModule],
  providers: [],
  exports: [],
})
export class ResumeAnalyzeModule {}
