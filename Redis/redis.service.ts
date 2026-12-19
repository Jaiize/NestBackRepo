import {
  Inject,
  Injectable,
  Logger,
  OnApplicationShutdown,
} from '@nestjs/common';
import { RedisClientType } from 'redis';
import { REDIS_PUBCLIENT, REDIS_SUBCLIENT } from './redis.constant';

@Injectable()
export class RedisService implements OnApplicationShutdown {
  private readonly logger = new Logger(RedisService.name);

  constructor(
    @Inject(REDIS_PUBCLIENT) private pubClient: RedisClientType,
    @Inject(REDIS_SUBCLIENT) private subClient: RedisClientType,
  ) {}

  async increment(key: string): Promise<number> {
    return await this.pubClient.incr(key);
  }

  async decrement(key: string): Promise<number> {
    return await this.pubClient.decr(key);
  }

  async incrementBy(key: string, step: number): Promise<number> {
    return await this.pubClient.incrBy(key, step);
  }

  async decrementBy(key: string, step: number): Promise<number> {
    return await this.pubClient.decrBy(key, step);
  }

  async hIncrBy(key: string, field: string, step: number): Promise<number> {
    return await this.pubClient.hIncrBy(key, field, step);
  }

  async set(
    key: string,
    value: number | Record<string, string>,
    expire?: { value: number; type: 'EX' | 'PX' | 'EXAT' | 'PXAT' | 'KEEPTTL' },
  ): Promise<void> {
    const narrowedVal =
      typeof value === 'number' ? value : JSON.stringify(value);

    if (expire?.value) {
      await this.pubClient.set(key, narrowedVal, {
        expiration: { type: expire.type, value: expire.value },
      });
    } else {
      await this.pubClient.set(key, narrowedVal);
    }
  }

  async eval(
    lua: string,
    options: { keys: (string | Buffer)[]; arguments: (string | Buffer)[] },
  ) {
    return await this.pubClient.eval(lua, options);
  }

  async hSet(key: string, value: Record<string, string>): Promise<void> {
    // const strainedValue = new Map();
    // Object.entries(value).map(([k, v]) => strainedValue.set(k, v.toString()));

    await this.pubClient.hSet(key, value);
    // await this.pubClient.hSet(key, strainedValue);
  }

  async del(key: string): Promise<number> {
    return await this.pubClient.del(key);
  }

  async hSetBy<val extends string>(
    key: string,
    fieldName: string,
    value: val,
  ): Promise<void> {
    await this.pubClient.hSet(key, fieldName, value);
  }

  async get(key: string): Promise<string | null> {
    const result = await this.pubClient.get(key);
    return result ? result : null;
  }

  async getJson<T>(key: string): Promise<T | null> {
    const result = await this.pubClient.get(key);
    return result ? (JSON.parse(result) as T) : null;
  }

  async onApplicationShutdown(signal?: string) {
    this.logger.log(
      `Recieved shutdown signal: ${signal}, Redis is shutting down...`,
    );

    try {
      await Promise.all([this.pubClient.close(), this.subClient.close()]);
      this.logger.log(`Redis client shut down gracefully!`);
    } catch (err) {
      this.logger.log('There was an error closing redis, forcing destroy', err);
      this.pubClient.destroy();
      this.subClient.destroy();
    }
  }

  scatchVoid() {
    // Might not be supported by upstash and other Redis-storage companies
    // await this.pubClient.json.set('user:1', '$', { name: 'John Doe', age: 20 });
    // await this.pubClient.json.get('user:1', { path: '$.name' });
    // await this.pubClient.expire(key, Date.now() + 10 * 60); // EX in 10 mins (in secs)
    // await this.pubClient.pExpire(key, 5000); // PX in 5 secs
    // await this.pubClient.expireAt(key, timestamp); // EXAT in mins
    // await this.pubClient.pExpireAt(key, timestamp); // PXAT in secs
    // await this.pubClient.ttl(key); // check secs left in secs
    // await this.pubClient.TTL(key); // check secs left in secs
    // await this.pubClient.pTTL(key); // check secs left in ms
    // await this.pubClient.sAdd(key, ""); // Adds value to an existing obj
    // await this.pubClient.sMembers('key'); // Fetches all members or value to set key provided
    // await this.pubClient.del(key) // Removes key and values
    // await this.pubClient.sRem('key', 'value') // Removes values
    // await this.pubClient.sIsMember('key', 'value'); // Checks if member is present
    // await this.pubClient.rename('key', 'newKey');
    // await this.pubClient.sInter(['post:1:likes', 'post:2:likes']); // Users who liked both post
    // await this.pubClient.sCard('key'); // count
    // await this.pubClient.hExpire(key, ['field', 'field'], 4555);
    // await this.pubClient.hExpire(key, 'field', 4555);
    // await this.pubClient.hTTL(key, ['field', '']); // Time left
    // await this.pubClient.zAdd('key', [
    //   { score: 10, value: 'user:1' },
    //   { score: 15, value: 'user:2' },
    // ]); // Ordered set
    // await this.pubClient.zIncrBy('key', 10, 'user:2');
    // await this.pubClient.zRangeWithScores('key', 0, 2, { REV: true }); // Get rank 0 = highest 1 = second highest
    // await this.pubClient.zRangeByScoreWithScores('key', 10, 14);
    // await this.pubClient.zRevRank('key', 'user:1'); // Returns the rank
    // await this.pubClient.zRem('key', 'user:1'); // Returns the rank
  }
}
