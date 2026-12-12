import { DataSource } from 'typeorm';

export default new DataSource({
  type: 'postgres',
  url: process.env.DIRECT_URL,
  entities: [__dirname + '/**/*.entity{.ts,.js}'],
  migrations: [__dirname + '/migrations/*{.ts,.js}'],
});
