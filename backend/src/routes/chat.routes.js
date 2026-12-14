import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { retrieveRagContext, invalidateRagCache } from '../services/rag.service.js';
import { generateAssistantReply } from '../services/llm.service.js';
import { verifyAdmin } from '../middleware/auth.js';

const router = Router();

const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many messages. Please wait a moment and try again.' },
});

router.post('/', chatLimiter, async (req, res) => {
  try {
    const { message, history = [], language = 'en' } = req.body || {};
    const trimmed = String(message || '').trim();
    if (!trimmed) {
      return res.status(400).json({ error: 'Message is required.' });
    }
    if (trimmed.length > 2000) {
      return res.status(400).json({ error: 'Message exceeds 2,000 character limit.' });
    }

    const lang = ['en', 'tr', 'fr'].includes(language) ? language : 'en';
    const safeHistory = Array.isArray(history)
      ? history
          .filter((h) => h && (h.role === 'user' || h.role === 'assistant') && typeof h.content === 'string')
          .slice(-6)
      : [];

    const { contextText, matchedProducts, kbEntries } = await retrieveRagContext(trimmed);
    const messages = [...safeHistory, { role: 'user', content: trimmed }];
    const result = await generateAssistantReply({
      messages,
      language: lang,
      ragContext: contextText,
      matchedProducts,
      kbEntries,
    });

    return res.json({
      reply: result.reply,
      provider: result.provider,
      model: result.model,
      matchedProducts,
    });
  } catch (err) {
    console.error('[POST /api/chat] Error:', err.message);
    return res.status(502).json({
      error: err.message || 'Unable to process chat message right now.',
    });
  }
});

router.post('/refresh-cache', verifyAdmin, (_req, res) => {
  invalidateRagCache();
  return res.json({ ok: true, message: 'RAG cache invalidated.' });
});

export default router;
