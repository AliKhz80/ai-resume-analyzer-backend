import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ApiErrorResponseDto {
  @ApiProperty({
    description: 'HTTP status code.',
    example: 400,
  })
  statusCode: number;

  @ApiProperty({
    description: 'Human-readable error message or array of validation errors.',
    oneOf: [
      { type: 'string', example: 'Invalid email or password' },
      {
        type: 'array',
        items: { type: 'string' },
        example: ['email must be an email', 'password must be longer than 8 characters'],
      },
    ],
  })
  message: string | string[];

  @ApiPropertyOptional({
    description: 'Error type identifier.',
    example: 'Bad Request',
  })
  error?: string;
}
