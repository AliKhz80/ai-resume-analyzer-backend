import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, MaxLength } from 'class-validator';
import { SessionContextDto } from './session-context.dto';

export class ResolveSessionDto extends SessionContextDto {
  @ApiPropertyOptional({
    description:
      'Existing refresh token stored by the client. Preferred when opening a new browser tab in the same session.',
    example:
      'a1b2c3d4e5f6....refresh-token-part-2',
  })
  @IsOptional()
  @IsString()
  refreshToken?: string;

  @ApiPropertyOptional({
    description:
      'User email. Required when no refresh token is available, together with device/browser/os context to locate the latest valid session.',
    example: 'ali@example.com',
    maxLength: 250,
    format: 'email',
  })
  @IsOptional()
  @IsEmail()
  @MaxLength(250)
  email?: string;
}
