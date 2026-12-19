export interface ConfigEnv {
  secret: string;
  s3_region: string;
  s3_accessKeyId: string;
  s3_secretAccessKey: string;
  refsecret: string;
  redis_url: string;
  upstash_redis_url: string;
  upstash_redis_token: string;
  salt: number;
  database: {
    port: number;
    username: string;
    password: string;
    name: string;
    host: string;
    direct_url: string;
    database_url: string;
  };
}

const config = (): ConfigEnv => ({
  s3_region: process.env.S3_REGION!,
  s3_accessKeyId: process.env.S3_ACCESSKEYID!,
  s3_secretAccessKey: process.env.S3_SECRETACCESSKEY!,
  secret: process.env.SECRET_KEY!,
  upstash_redis_token: process.env.UPSTASH_REDIS_REST_TOKEN!,
  upstash_redis_url: process.env.UPSTASH_REDIS_REST_URL!,
  redis_url: process.env.REDIS_URL!,
  refsecret: process.env.REF_SECRET_KEY!,
  salt: parseInt(process.env.SALT!),
  database: {
    name: process.env.DB_DATABASE!,
    host: process.env.DB_HOST!,
    port: parseInt(process.env.DB_PORT!),
    username: process.env.DB_USER!,
    direct_url: process.env.DIRECT_URL!,
    database_url: process.env.DATABASE_URL!,
    password: process.env.DB_CODE!,
  },
});

export default config;
