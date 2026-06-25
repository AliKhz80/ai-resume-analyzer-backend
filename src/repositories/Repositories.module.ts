import { Module } from '@nestjs/common';
import { UserResumeRepository } from './user-resume-repository';
import { ResumeAnalyzeRepository } from './resume-analyze-repository';
import { UserRepository } from './user-repository';
import { UserSessionRepository } from './user-session-repository';

@Module({
  providers: [
    UserResumeRepository,
    ResumeAnalyzeRepository,
    UserRepository,
    UserSessionRepository,
  ],
  exports: [
    UserResumeRepository,
    ResumeAnalyzeRepository,
    UserRepository,
    UserSessionRepository,
  ],
})
export class RepositoriesModule {}
