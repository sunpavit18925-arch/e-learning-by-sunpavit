import 'dotenv/config';
import app from './app';
import { ensureSchema } from './config/schema';

const port = Number(process.env.PORT || 4000);
const host = process.env.HOST || '0.0.0.0';

ensureSchema()
  .then(() => {
    const server = app.listen(port, host, () => {
      console.log(`API listening on http://${host}:${port}`);
    });
    const shutdown = () => {
      server.close(() => process.exit(0));
    };
    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);
  })
  .catch((e) => {
    console.error('Database startup failed:', e.message);
    process.exitCode = 1;
  });
