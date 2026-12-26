import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import routes from './routes/courseRoutes';
import { isMockDb } from './config/database';

const app = express();
app.set('trust proxy', 1);

const allowedOrigins = (process.env.WEB_ORIGIN || 'http://localhost:3000')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) {
        callback(null, true);
        return;
      }
      const normalized = origin.replace(/\/+$/, '');
      if (
        allowedOrigins.includes('*') ||
        allowedOrigins.includes(normalized) ||
        /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(normalized) ||
        /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(normalized)
      ) {
        callback(null, true);
        return;
      }
      callback(Object.assign(new Error('Origin not allowed by CORS'), { status: 403 }));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '2mb' }));

const uploadDir = path.resolve(__dirname, '../uploads');
fs.mkdirSync(uploadDir, { recursive: true });
app.use('/uploads', express.static(uploadDir));

const assetUploads = path.resolve(__dirname, '../assets/uploads');
if (fs.existsSync(assetUploads)) {
  app.use('/uploads', express.static(assetUploads));
}

const assetImages = path.resolve(__dirname, '../assets/image');
if (fs.existsSync(assetImages)) {
  app.use('/image', express.static(assetImages));
}

app.get('/', (_req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'elearning-api' });
});

app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', database: isMockDb ? 'mock-memory' : 'mysql' });
});

app.use('/api', routes);

app.use((err: Error & { status?: number }, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err.message);
  res.status(err.status || 500).json({
    message: err.status ? err.message : 'เกิดข้อผิดพลาดในการเชื่อมต่อหรือประมวลผลข้อมูล',
  });
});

export default app;
