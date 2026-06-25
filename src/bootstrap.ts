import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { PORT } from './main';

export async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    })
  );

  const config = new DocumentBuilder()
    .setTitle('AI Resume Analyzer API')
    .setDescription(
      'The core REST endpoints driving the AI Resume Analyzer engine'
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
      'JWT-auth'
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

  const port = PORT || 3000;
  await app.listen(port);
  console.log(`Server started on port ${port}`);
}
