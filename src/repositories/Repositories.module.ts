import { Module } from '@nestjs/common';
import { UserResumeRepository } from './user-resume-repository';
import { ResumeAnalyzeRepository } from './resume-analyze-repository';
import { UserRepository } from './user-repository';

@Module({
  imports: [],
  providers: [UserResumeRepository, ResumeAnalyzeRepository, UserRepository],
  exports: [UserResumeRepository, ResumeAnalyzeRepository, UserRepository],
})
export class RepositoriesModule {}
