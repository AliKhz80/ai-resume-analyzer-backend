import { ApiProperty } from '@nestjs/swagger';
import { AuthProvider } from '../../../../prisma/generated/client';

export class AuthUserDto {
  @ApiProperty({
    description: 'Internal user identifier.',
    example: 1,
  })
  id: number;

  @ApiProperty({
    description: 'Display name of the authenticated user.',
    example: 'Ali Rezaei',
  })
  fullName: string;

  @ApiProperty({
    description: 'User email address.',
    example: 'ali@example.com',
    format: 'email',
  })
  email: string;

  @ApiProperty({
    description: 'Profile photo URL, if available.',
    example: 'https://lh3.googleusercontent.com/a/profile-photo',
    nullable: true,
    required: false,
  })
  photo: string | null;

  @ApiProperty({
    description: 'Authentication provider used for this account.',
    enum: AuthProvider,
    example: AuthProvider.LOCAL,
  })
  provider: AuthProvider;

  @ApiProperty({
    description: 'Whether the user email has been verified.',
    example: false,
  })
  isEmailVerified: boolean;
}

export class AuthResponseDto {
  @ApiProperty({
    description:
      'Short-lived JWT access token. Send as `Authorization: Bearer <token>` on protected routes.',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  accessToken: string;

  @ApiProperty({
    description:
      'Long-lived refresh token tied to the current device session. Store securely on the client.',
    example: 'a1b2c3d4e5f67890abcdef....session-refresh-token',
  })
  refreshToken: string;

  @ApiProperty({
    description: 'ISO timestamp when the refresh token session expires.',
    example: '2026-06-21T12:00:00.000Z',
    format: 'date-time',
  })
  expiresAt: string;

  @ApiProperty({
    description:
      'True when an existing valid session was reused for this device/browser; false when a new session was created.',
    example: true,
  })
  sessionReused: boolean;

  @ApiProperty({
    description: 'Authenticated user profile.',
    type: AuthUserDto,
  })
  user: AuthUserDto;
}
