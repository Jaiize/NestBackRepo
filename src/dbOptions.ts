import { DataSourceOptions } from 'typeorm';

export const getDBOptions = (url: string): DataSourceOptions => {
  return {
    type: 'postgres',
    url,
    entities: [__dirname + '/**/*.entity{.ts,.js}'],
    migrations: [__dirname + '/migrations/*{.ts,.js}'],
    synchronize: false,
    logging: false
  };
};
