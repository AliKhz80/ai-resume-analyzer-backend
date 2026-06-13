import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';

@Module({
  imports: [],
  providers: [],
  exports: [AuthService],
})
export class AuthModule {}
