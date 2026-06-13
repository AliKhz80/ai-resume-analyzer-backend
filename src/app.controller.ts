import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
// 1. Import the Swagger decorators
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('General') // Groups this endpoint under a 'General' heading in the Swagger UI
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @ApiOperation({
    summary: 'Health check / Welcome endpoint',
    description:
      'Returns a basic welcome string to verify the API gateway is up and running.',
  })
  @ApiResponse({
    status: 200,
    description: 'The service is healthy and responding.',
    type: String, // Explicitly tells Swagger that the return type is a plain string
  })
  getHello(): string {
    return this.appService.getHello();
  }
}
