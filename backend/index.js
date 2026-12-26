import express from 'express';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import routes from './routes/index.js';
import { authenticate } from './middleware/auth.js';
import { handleError, notFound } from './middleware/errors.js';
import { CLIENT_ORIGIN, MONGODB_URI, PORT } from './config/config.js';
import { assertTransactionSupport, legacyRoomIndexes } from './config/roomIndex.js';

const app = express();
const clientBuild = fileURLToPath(new URL('../frontend/dist', import.meta.url));

app.disable('x-powered-by');
app.use(helmet());
app.use(cors({
  origin: CLIENT_ORIGIN,
  credentials: true
}));
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 50, standardHeaders: true, legacyHeaders: false }));

app.use('/api', authenticate);

app.get('/api/health', (_req, res) =>
  res.json({
    status: 'ok',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  })
);

app.use('/api', routes);

if (existsSync(clientBuild)) {
  app.use(express.static(clientBuild));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(fileURLToPath(new URL('../frontend/dist/index.html', import.meta.url)));
  });
}

app.use(notFound);
app.use(handleError);

try {
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB');
  await assertTransactionSupport();
  if ((await legacyRoomIndexes()).length) {
    throw new Error('Room assignment migration required. Stop all backend instances and run npm run migrate:rooms.');
  }
  app.listen(PORT, () => console.log(`HostelHub API listening at http://localhost:${PORT}`));
} catch (error) {
  console.error('Unable to start API:', error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
}