import { DataSource } from 'typeorm';
import dotenv from 'dotenv';
import { RefreshToken } from '../entities/RefreshToken';
import { Url } from '../entities/Url';
import { User } from '../entities/User';
import { CreateUrl1782473617012 } from '../migrations/1782473617012-CreateUrl';
import { CreateUrl1782997897458 } from '../migrations/1782997897458-CreateUrl';

dotenv.config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
  entities: [User, Url, RefreshToken],
  migrations: [CreateUrl1782473617012, CreateUrl1782997897458],
  synchronize: false,
});