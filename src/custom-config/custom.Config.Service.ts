import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ConfigEnv } from '../config/config.config';

@Injectable()
export class CustomConfiguration {
  constructor(private configService: ConfigService) {}

  get secretKey() {
    return this.configService.get<ConfigEnv['secret']>('secret');
  }

  get s3AcccessKeyId() {
    return this.configService.get<ConfigEnv['s3_accessKeyId']>(
      's3_accessKeyId',
    );
  }

  get s3Region() {
    return this.configService.get<ConfigEnv['s3_region']>('s3_region');
  }

  get s3SecretAccessKey() {
    return this.configService.get<ConfigEnv['s3_secretAccessKey']>(
      's3_secretAccessKey',
    );
  }

  get refSecretKey() {
    return this.configService.get<ConfigEnv['refsecret']>('refsecret');
  }

  get dataName() {
    return this.configService.get<ConfigEnv['database']['name']>(
      'database.name',
    );
  }

  get redisUrl() {
    return this.configService.get<ConfigEnv['redis_url']>('redis_url');
  }

  get upstashRedisUrl() {
    return this.configService.get<ConfigEnv['upstash_redis_url']>(
      'upstash_redis_url',
    );
  }

  get upstashRedisToken() {
    return this.configService.get<ConfigEnv['upstash_redis_token']>(
      'upstash_redis_token',
    );
  }

  get dataPort() {
    return this.configService.get<ConfigEnv['database']['port']>(
      'database.port',
    );
  }

  get dataUser() {
    return this.configService.get<ConfigEnv['database']['username']>(
      'database.username',
    );
  }

  get dataPass() {
    return this.configService.get<ConfigEnv['database']['password']>(
      'database.password',
    );
  }

  get dbUrl() {
    return this.configService.get<ConfigEnv['database']['database_url']>(
      'database.database_url',
    );
  }

  get directUrl() {
    return this.configService.get<ConfigEnv['database']['direct_url']>(
      'database.direct_url',
    );
  }

  get dataHost() {
    return this.configService.get<ConfigEnv['database']['host']>(
      'database.host',
    );
  }

  get salt() {
    return this.configService.get<ConfigEnv['salt']>('salt');
  }

  get allEnv() {
    return process.env;
  }

  get path() {
    return process.cwd();
  }

  set set({ key, value }: { key: string; value: string }) {
    this.configService.set(key, value);
  }

  // getEnv(key: string) {
  //   return this.configService.getOrThrow(key);
  // }
}
