import 'dotenv/config';
import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { Menu } from './entity/Menu';
import { User } from './entity/User';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 5432),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'kafe_db',
  synchronize: true,
  logging: false,
  entities: [User, Menu]
});
