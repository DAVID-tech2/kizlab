import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { initFirebaseAdmin } from './config/firebase.js';
import { warmRagCache } from './services/rag.service.js';
import healthRoutes from './routes/health.routes.js';
import chatRoutes from './routes/chat.routes.js';
import imagekitRoutes from './routes/imagekit.routes.js';

initFirebaseAdmin();

const app = express();
const PORT = Number(process.env.PORT) || 4000;

const defaultOrigins = [
  'http://localhost:5173',
  'https://kizlab.web.app',
  'https://kizlab.firebaseapp.com',
];

const envOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((s) => s.trim().replace(/\/$/, ''))
  .filter(Boolean);

const allowedOrigins = [...new Set([...defaultOrigins, ...envOrigins])];

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(
  cors({
    origin(origin, callback) {
      const normalized = origin ? origin.replace(/\/$/, '') : '';
      if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(normalized)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

app.get('/', (_req, res) => {
  res.json({
    name: 'KIZLAB API',
    status: 'running',
    endpoints: ['/api/health', '/api/chat', '/api/imagekit/auth', '/api/imagekit/upload'],
  });
});

app.use('/api/health', healthRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/imagekit', imagekitRoutes);

app.use((err, _req, res, _next) => {
  console.error('[Server Error]', err.message);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`[KIZLAB API] Listening on http://localhost:${PORT}`);
    warmRagCache();
  });
}

export default app;
