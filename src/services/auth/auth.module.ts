import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from '../../controllers/auth/auth.controller';
import { RepositoriesModule } from '../../repositories/Repositories.module';
import { AuthService } from './auth.service';
import { JWT_ACCESS_EXPIRES_IN, JWT_SECRET } from '../../main';

@Module({
  imports: [
    RepositoriesModule,
    JwtModule.register({
      secret: JWT_SECRET,
      signOptions: {
        expiresIn: JWT_ACCESS_EXPIRES_IN as `${number}m`,
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService],
  exports: [AuthService, JwtModule],
})
export class AuthModule {}
