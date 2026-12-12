import express, { type ErrorRequestHandler } from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes';
import menuRoutes from './routes/menu.routes';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'API Kafe aktif.' });
});
app.use('/api/auth', authRoutes);
app.use('/api/menu', menuRoutes);

app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Endpoint tidak ditemukan.' });
});

const tanganiGalat: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.status === 400 || error.status === 413) {
    res.status(error.status).json({ success: false, message: 'Badan permintaan tidak valid atau terlalu besar.' });
    return;
  }
  console.error(error);
  res.status(500).json({ success: false, message: 'Server gagal memproses permintaan.' });
};
app.use(tanganiGalat);

export default app;
