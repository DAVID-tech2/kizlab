import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { initFirebaseAdmin } from './config/firebase.js';
import healthRoutes from './routes/health.routes.js';
import chatRoutes from './routes/chat.routes.js';
import imagekitRoutes from './routes/imagekit.routes.js';

initFirebaseAdmin();

const app = express();
const PORT = Number(process.env.PORT) || 4000;

const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:5173')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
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

app.listen(PORT, () => {
  console.log(`[KIZLAB API] Listening on http://localhost:${PORT}`);
});
