import { Global, Module } from '@nestjs/common';
import { createClient } from 'redis';
import { CustomConfiguration } from 'src/custom-config/custom.Config.Service';
import { RedisService } from './redis.service';
import { REDIS_PUBCLIENT, REDIS_SUBCLIENT } from './redis.constant';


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
      inject: [CustomConfiguration],
      useFactory: async (custom: CustomConfiguration) => {
        const sub = createClient({ url: custom.redisUrl });
        await sub.connect();

        sub.on('error', (err) => console.log('Redis Sub Error', err));

        return sub;
      },
    },
    RedisService,
    CustomConfiguration,
  ],
  exports: [REDIS_PUBCLIENT, REDIS_SUBCLIENT, RedisService],
})
export class RedisModule {}
