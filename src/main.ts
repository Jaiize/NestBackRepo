import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ErrorFilter } from './ErrorFilter';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { BadRequestException, ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import { IoAdapter } from '@nestjs/platform-socket.io';
// import { RedisClientType } from 'redis';
// import { REDIS_PUBCLIENT, REDIS_SUBCLIENT } from 'Redis/redis.module';
// import { RedisIoAdapter } from 'Redis/RedisAdapter'; 

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Global Module level
  // const pub: RedisClientType = app.get(REDIS_PUBCLIENT);
  // const sub: RedisClientType = app.get(REDIS_SUBCLIENT);
  // app.useWebSocketAdapter(new RedisIoAdapter(app, pub, sub));

  app.useWebSocketAdapter(new IoAdapter(app));

  app.enableCors({
    origin: '*',
    credentials: true,
    // exposedHeaders: ['Authorization'],
  });

  app.useGlobalFilters(new ErrorFilter());


  app.use(cookieParser());
  const config = new DocumentBuilder()
    .setTitle('NestJS API for Hotel-inventory app')
    .setDescription(
      'A large hotel app that supports following, follow back, make comments and reply to comments, react to posts (rooms), react to comments and chat',
    )
    .setVersion('0.10.21')
    .addTag('nestjs')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      'access_token',
    )
    .build();

  const doc = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, doc);


  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      skipMissingProperties: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
      exceptionFactory: (error) => {
        const messages = error.map(
          (e) => Object.values(e.constraints || {})[0],
        );
        return new BadRequestException({
          message: messages[0],
        });
      },
    }),
  );

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
