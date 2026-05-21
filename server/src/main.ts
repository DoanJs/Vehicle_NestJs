import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

const cookieParser = require("cookie-parser");

async function bootstrap() {
  const app = await NestFactory.create(AppModule);


  app.use(cookieParser());
  // Test
  app.enableCors({
    origin: ['http://localhost:3000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  // All
  // app.enableCors({
  //   origin: true,
  //   credentials: true,
  // });

  await app.listen(5000);
}
bootstrap();
