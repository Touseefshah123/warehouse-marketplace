import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import { join } from 'path';

dotenv.config();

const dbUrl = process.env.DATABASE_URL!;
const ssl =
  process.env.DB_SSL === 'false'
    ? false
    : dbUrl?.includes('sslmode=disable')
      ? false
      : true;

export default new DataSource({
  type: 'postgres',
  url: dbUrl,
  ssl,
  entities: [join(__dirname, '..', '**', '*.entity.{ts,js}')],
  migrations: [join(__dirname, '..', 'migrations', '*.{ts,js}')],
  migrationsTableName: 'migrations',
  migrationsTransactionMode: 'each',
});
