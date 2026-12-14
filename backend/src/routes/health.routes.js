import { Router } from 'express';
import { isAdminSdkReady } from '../config/firebase.js';

const router = Router();

router.get('/', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'kizlab-backend',
    timestamp: new Date().toISOString(),
    firebaseAdminReady: isAdminSdkReady(),
    providers: {
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
      groqConfigured: Boolean(process.env.GROQ_API_KEY),
      imagekitConfigured: Boolean(
        process.env.IMAGEKIT_PUBLIC_KEY &&
          process.env.IMAGEKIT_PRIVATE_KEY &&
          process.env.IMAGEKIT_URL_ENDPOINT
      ),
    },
  });
});

export default router;
