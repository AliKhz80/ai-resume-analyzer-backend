import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class LogoutDto {
  @ApiProperty({
    description: 'Refresh token of the session to revoke.',
    example: 'a1b2c3d4e5f67890abcdef....session-refresh-token',
  })
  @IsString()
  refreshToken: string;
}

export class LogoutResponseDto {
  @ApiProperty({
    description: 'Logout result message.',
    example: 'Logged out successfully',
  })
  message: string;
}
