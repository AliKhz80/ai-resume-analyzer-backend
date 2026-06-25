import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { SessionContextDto } from './session-context.dto';

export class LocalSignupDto extends SessionContextDto {
  @ApiProperty({
    description: 'Display name of the user.',
    example: 'Ali Rezaei',
    maxLength: 50,
  })
  @IsString()
  @MaxLength(50)
  fullName: string;

  @ApiProperty({
    description: 'Unique email address used for local authentication.',
    example: 'ali@example.com',
    maxLength: 250,
    format: 'email',
  })
  @IsEmail()
  @MaxLength(250)
  email: string;

  @ApiProperty({
    description: 'Account password. Must be at least 8 characters.',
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
