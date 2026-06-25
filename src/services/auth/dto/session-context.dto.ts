import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class SessionContextDto {
  @ApiPropertyOptional({
    description:
      'Device type detected on the client. Used to match and reuse existing sessions.',
    example: 'Desktop',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  device?: string;

  @ApiPropertyOptional({
    description:
      'Browser name detected on the client. Used for session fingerprinting.',
    example: 'Chrome',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  browser?: string;

  @ApiPropertyOptional({
    description:
      'Operating system detected on the client. Used for session fingerprinting.',
    example: 'Windows',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  os?: string;

  @ApiPropertyOptional({
    description:
      'Optional geographic hint for the session (city, country). Can be provided by the client.',
    example: 'Tehran, Iran',
    maxLength: 150,
  })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  location?: string;
}
