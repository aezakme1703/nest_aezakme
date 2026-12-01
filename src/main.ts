import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe({
    transform: true, // Включает преобразование типов
    whitelist: true, // Удаляет из DTO поля, которых нет в классе
    forbidNonWhitelisted: true, // вместо удаления от whitelist - выбросим исключение
  }))
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
