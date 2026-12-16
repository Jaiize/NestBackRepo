import { DataSource } from 'typeorm';
import { getDBOptions } from './dbOptions';


export default new DataSource(getDBOptions(String(process.env.DIRECT_URL)));
