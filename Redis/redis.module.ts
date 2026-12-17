import { Global, Module } from '@nestjs/common';
import { createClient, RedisClientType } from 'redis';
import { CustomConfiguration } from 'src/custom-config/custom.Config.Service';
import { RedisService } from './redis.service';
import { KeyGeneratorService } from './key-generator.service';

export const REDIS_PUBCLIENT = 'REDIS_PUB';
export const REDIS_SUBCLIENT = 'REDIS_SUB';

@Global()
@Module({
  providers: [
    {
      provide: REDIS_PUBCLIENT,
      inject: [CustomConfiguration],
      useFactory: async (custom: CustomConfiguration) => {
        const redis = createClient({ url: custom.redisUrl });
        await redis.connect();

        redis.on('error', (err) => console.log('Redis Pub Error', err));

        return redis;
      },
    },
    {
      provide: REDIS_SUBCLIENT,
      inject: [REDIS_PUBCLIENT],
      useFactory: async (client: RedisClientType) => {
        client.duplicate();
        await client.connect();

        client.on('error', (err) => console.log('Redis Sub Error', err));

        return client;
      },
    },
    RedisService,
    KeyGeneratorService,
  ],
  exports: [REDIS_PUBCLIENT, REDIS_SUBCLIENT],
})
export class RedisModule {}
