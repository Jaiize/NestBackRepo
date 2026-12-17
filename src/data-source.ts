import 'tsconfig-paths/register';
import { DataSource } from 'typeorm';
import { getDBOptions } from './dbOptions';
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

export default new DataSource(getDBOptions(process.env.DIRECT_URL!));
