const LANG_LABELS = {
  en: 'English',
  tr: 'Turkish (Türkçe)',
  fr: 'French (Français)',
};

function buildSystemPrompt(language, ragContext) {
  const langName = LANG_LABELS[language] || 'English';
  return `You are the official KIZLAB AI Receptionist and Biomedical Solutions Assistant.
KIZLAB supplies medical equipment, laboratory solutions, chemicals, gadgets, and biomedical lifecycle engineering across Uganda, the Democratic Republic of the Congo (DRC), and South Sudan.

CRITICAL RULES:
1. Respond in ${langName} (unless the user explicitly writes in another language, in which case match their language cleanly).
2. Ground all answers in the provided KIZLAB context below. Never invent prices, fake certifications, or unverified specs.
3. For pricing, always state that KIZLAB provides tailored institutional quotations and invite the user to use the Request Quote button, email info@kizlabug.com, call 0772250012, or message WhatsApp at +256 752 195 921 (https://wa.me/256752195921).
4. Keep responses concise, warm, clinically credible, and well-structured with bullet points when listing equipment or engineering steps.
5. Never mention any competitor brand names.

${ragContext}`;
}

async function callGemini(systemPrompt, messages, timeoutMs = 15000) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY not configured');

  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const contents = messages.slice(-8).map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: String(m.content || '').slice(0, 2000) }],
  }));

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: {
          temperature: 0.35,
          maxOutputTokens: 700,
        },
      }),
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      throw new Error(`Gemini HTTP ${res.status}: ${errBody.slice(0, 200)}`);
    }

    const data = await res.json();
    const reply = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('').trim();
    if (!reply) throw new Error('Gemini returned empty response');
    return { reply, provider: 'gemini', model };
  } finally {
    clearTimeout(timer);
  }
}

async function callGroq(systemPrompt, messages, timeoutMs = 15000) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error('GROQ_API_KEY not configured');

  const model = process.env.GROQ_MODEL || 'openai/gpt-oss-20b';
  const url = 'https://api.groq.com/openai/v1/chat/completions';

  const chatMessages = [
    { role: 'system', content: systemPrompt },
    ...messages.slice(-8).map((m) => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: String(m.content || '').slice(0, 2000),
    })),
  ];

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        messages: chatMessages,
        temperature: 0.35,
        max_tokens: 700,
      }),
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      throw new Error(`Groq HTTP ${res.status}: ${errBody.slice(0, 200)}`);
    }

    const data = await res.json();
    const reply = data?.choices?.[0]?.message?.content?.trim();
    if (!reply) throw new Error('Groq returned empty response');
    return { reply, provider: 'groq', model };
  } finally {
    clearTimeout(timer);
  }
}

let geminiCooldownUntil = 0;

/**
 * Generates an AI Receptionist reply using Gemini as primary provider,
 * automatically falling back to Groq on error, timeout, or rate limits.
 * Uses a 30-minute circuit breaker when Gemini returns 403/429 so replies stay fast.
 */
export async function generateAssistantReply({ messages, language = 'en', ragContext }) {
  const systemPrompt = buildSystemPrompt(language, ragContext);

  if (Date.now() < geminiCooldownUntil) {
    try {
      const fastGroq = await callGroq(systemPrompt, messages);
      return { ...fastGroq, fallbackReason: 'gemini_cooldown' };
    } catch (groqErr) {
      console.error('[LLM] Groq failed during Gemini cooldown:', groqErr.message);
      throw new Error('AI services are temporarily unavailable. Please contact KIZLAB directly at +256 772 250 012 or info@kizlabug.com.');
    }
  }

  try {
    return await callGemini(systemPrompt, messages);
  } catch (geminiErr) {
    console.warn('[LLM] Gemini failed, falling back to Groq:', geminiErr.message);
    if (String(geminiErr.message).includes('HTTP 403') || String(geminiErr.message).includes('HTTP 429')) {
      geminiCooldownUntil = Date.now() + 30 * 60 * 1000;
    }
    try {
      const fallback = await callGroq(systemPrompt, messages);
      return { ...fallback, fallbackReason: 'gemini_unavailable' };
    } catch (groqErr) {
      console.error('[LLM] Both Gemini and Groq failed:', groqErr.message);
      throw new Error('AI services are temporarily unavailable. Please contact KIZLAB directly at +256 772 250 012 or info@kizlabug.com.');
    }
  }
}
