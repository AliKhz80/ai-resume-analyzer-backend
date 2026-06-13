import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import 'dotenv/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export const env = {
  // Database
  DATABASE_URL: process.env.DATABASE_URL!,

  // Server
  PORT: process.env.PORT,

  // AWS
  AWS_REGION: process.env.AWS_REGION!,
  AWS_ACCESS_KEY_ID: process.env.AWS_ACCESS_KEY_ID!,
  AWS_SECRET_ACCESS_KEY: process.env.AWS_SECRET_ACCESS_KEY!,
  AWS_S3_BUCKET_NAME: process.env.AWS_S3_BUCKET_NAME!,
  AWS_CUSTOM_ENDPOINT: process.env.AWS_CUSTOM_ENDPOINT!,

  //AI
  GEMINI_API_KEY: process.env.GEMINI_API_KEY!,
} as const;

export type Env = typeof env;

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const config = new DocumentBuilder()
    .setTitle('AI Resume Analyzer API')
    .setDescription(
      'The core REST endpoints driving the AI Resume Analyzer engine',
    )
    .setVersion('1.0')
    // Naming this 'JWT-auth' lets you link it to your controllers using @ApiBearerAuth('JWT-auth')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter your valid access token here to test secure routes',
        in: 'header',
      },
      'JWT-auth',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);

  // Native Swagger options to keep token active on page refresh
  const nativeOptions = {
    swaggerOptions: {
      persistAuthorization: true,
    },
  };

  // Pass nativeOptions as the 4th argument
  SwaggerModule.setup('docs', app, document, nativeOptions);

  const port = env.PORT || 3000;
  await app.listen(port);
  console.log(`Server started on port ${port}`);
}
bootstrap();
