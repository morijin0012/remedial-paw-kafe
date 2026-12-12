import 'reflect-metadata';
import 'dotenv/config';
import app from './app';
import { AppDataSource } from './data-source';
import { jwtSecret } from './middleware/auth.middleware';

async function mulai() {
  jwtSecret();
  const port = Number(process.env.PORT || 4000);
  await AppDataSource.initialize();
  console.log('Database PostgreSQL terhubung.');
  app.listen(port, '127.0.0.1', () => {
    console.log('Server API Kafe berjalan di http://localhost:' + port);
  });
}

mulai().catch((error: unknown) => {
  console.error('Backend gagal dijalankan:', error);
  process.exitCode = 1;
});
