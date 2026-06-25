import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';
import { SessionContextDto } from './session-context.dto';

export class LoginDto extends SessionContextDto {
  @ApiProperty({
    description: 'Registered email address.',
    example: 'ali@example.com',
    maxLength: 250,
    format: 'email',
  })
  @IsEmail()
  @MaxLength(250)
  email: string;

  @ApiProperty({
    description: 'Account password.',
    example: 'StrongPass123!',
    minLength: 8,
    maxLength: 128,
    format: 'password',
  })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password: string;
}
