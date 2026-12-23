import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ValidationPipe } from '@nestjs/common';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter.js';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const config = new DocumentBuilder()
    .addBearerAuth()
    .setTitle('User Auth API')
    .setDescription('The User Auth API provides registration, authorization, and management of user profiles and lists.')
    .setVersion('1.0')
    .build()
  SwaggerModule.setup('api', app, SwaggerModule.createDocument(app, config));

  const configService = app.get(ConfigService)

  app.useGlobalPipes(new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true,
  }))

  app.useGlobalFilters(new GlobalExceptionFilter())

  await app.listen(configService.getOrThrow<number>('app.port'));
}
await bootstrap();
