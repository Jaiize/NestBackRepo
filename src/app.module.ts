import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from './user/user.module';
import { RoomsModule } from './rooms/rooms.module';
import { FamilyModule } from './family/family.module';
import { TokenModule } from './token/token.module';
import { APP_GUARD } from '@nestjs/core';
import { AuthModule } from './auth/auth.module';
import { ConfigModule } from '@nestjs/config';
import { JwtAuthGuard } from './auth/jwt-strategy/jwt.auth.guard';
import { CustomConfiguration } from './custom-config/custom.Config.Service';
import { FileModule } from './file/file.module';
import { CommentModule } from './comment/comment.module';
import { CommentReactModule } from './comment-react/comment-react.module';
import { UserGqlModule } from './GraphQl/user-gql/user-gql.module';
import { TokenService } from './token/token.service';
import { UserService } from './user/user.service';
import { WhatToWhatService } from './what-to-what/what-to-what.service';
import { CustomConfigModule } from './custom-config/custom-config.module';
import configuration from './config/config.config';
import { WebSocketModule } from './web-socket/web-socket.module';
import { ChatModule } from './chat/chat.module';
import { getDBOptions } from './dbOptions';
import { S3Module } from './s3/s3.module';
// import { RedisModule } from 'Redis/redis.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
      load: [configuration],
    }),
    TypeOrmModule.forRootAsync({
      imports: [CustomConfigModule],
      inject: [CustomConfiguration],
      useFactory: (config: CustomConfiguration) =>
        getDBOptions(String(config.dbUrl)),
    }),
    UserModule,
    AuthModule,
    RoomsModule,
    FamilyModule,
    TokenModule,
    FileModule,
    CommentModule,
    CommentReactModule,
    UserGqlModule,
    CustomConfigModule,
    WebSocketModule,
    ChatModule,
    S3Module,
    // RedisModule
  ],
  controllers: [AppController],
  providers: [
    AppService,
    TokenService,
    UserService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    WhatToWhatService,
  ],
})
export class AppModule {}
