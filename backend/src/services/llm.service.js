const LANG_LABELS = {
  en: 'English',
  tr: 'Turkish (Türkçe)',
  fr: 'French (Français)',
};

let geminiCooldownUntil = 0;

function buildSystemPrompt(language, ragContext) {
  const langName = LANG_LABELS[language] || 'English';
  return `You are the official KIZLAB AI Support Assistant.
KIZLAB (founded 2026 by CEO Mr. Kizza Isma Kinyiri) is headquartered on Gabula Road, Jinja City, Uganda. KIZLAB supplies certified medical equipment, laboratory solutions, chemicals, gadgets, and biomedical lifecycle support across Uganda, and coordinates cross-border institutional supply to DRC and South Sudan, with direct manufacturing & sourcing partnership with Netumed in Türkiye.

CRITICAL RULES:
1. Respond in ${langName} (unless the user explicitly writes in another language, in which case match their language cleanly).
2. Ground all answers in the provided KIZLAB context below. Never invent prices or unverified specs.
3. For pricing, invite the buyer to use the Request Quote button, call +256 772 250 012, WhatsApp +256 752 195 921 (https://wa.me/256752195921), or email info@kizlabug.com.
4. State clearly that KIZLAB's headquarters is on Gabula Road, Jinja City, Uganda (never claim physical branches in DRC or South Sudan, and never claim we supply *to* Türkiye — we source *from* Türkiye).
5. Keep responses warm, concise, clinically credible, and cleanly formatted.

${ragContext}`;
}

async function callGemini(systemPrompt, messages, timeoutMs = 12000) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_NOT_CONFIGURED');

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
        generationConfig: { temperature: 0.35, maxOutputTokens: 700 },
      }),
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      throw new Error(`Gemini HTTP ${res.status}: ${errBody.slice(0, 180)}`);
    }

    const data = await res.json();
    const reply = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('').trim();
    if (!reply) throw new Error('Gemini returned empty response');
    return { reply, provider: 'gemini', model };
  } finally {
    clearTimeout(timer);
  }
}

async function callGroqModel(model, systemPrompt, messages, timeoutMs = 15000) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error('GROQ_NOT_CONFIGURED');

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
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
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
      throw new Error(`Groq(${model}) HTTP ${res.status}: ${errBody.slice(0, 180)}`);
    }

    const data = await res.json();
    const reply = data?.choices?.[0]?.message?.content?.trim();
    if (!reply) throw new Error(`Groq(${model}) returned empty response`);
    return { reply, provider: 'groq', model };
  } finally {
    clearTimeout(timer);
  }
}

function buildRetrievalOnlyReply({ matchedProducts = [], kbEntries = [] }) {
  const lines = [];
  if (matchedProducts.length > 0) {
    lines.push('Here are matching KIZLAB systems from our catalog:');
    for (const p of matchedProducts.slice(0, 4)) {
      lines.push(`• ${p.name}${p.model ? ` (Model: ${p.model})` : ''} — ${p.category}`);
    }
    lines.push('');
  } else if (kbEntries.length > 0) {
    lines.push(kbEntries[0].content);
    lines.push('');
  }
  lines.push(
    'For tailored institutional pricing, technical datasheets, or delivery across Uganda, DRC, and South Sudan, contact KIZLAB (Gabula Road, Jinja City, Uganda):',
    '• Phone: +256 772 250 012',
    '• WhatsApp: +256 752 195 921 (https://wa.me/256752195921)',
    '• Email: info@kizlabug.com'
  );
  return {
    reply: lines.join('\n'),
    provider: 'retrieval-only',
    model: 'kizlab-rag-direct',
  };
}

/**
 * 3-tier resilient AI generator:
 * 1. Gemini API (with 30-min circuit breaker on 403/429)
 * 2. Groq multi-model fallback chain
 * 3. Grounded retrieval-only response (NEVER returns 502/error to the user!)
 */
export async function generateAssistantReply({
  messages,
  language = 'en',
  ragContext,
  matchedProducts = [],
  kbEntries = [],
}) {
  const systemPrompt = buildSystemPrompt(language, ragContext);

  // Tier 1: Gemini primary
  if (Date.now() >= geminiCooldownUntil && process.env.GEMINI_API_KEY) {
    try {
      return await callGemini(systemPrompt, messages);
    } catch (geminiErr) {
      console.warn('[LLM] Gemini unavailable, switching to Groq:', geminiErr.message);
      if (String(geminiErr.message).includes('HTTP 403') || String(geminiErr.message).includes('HTTP 429')) {
        geminiCooldownUntil = Date.now() + 30 * 60 * 1000;
      }
    }
  }

  // Tier 2: Groq multi-model fallback chain
  const groqModels = [
    ...new Set([
      process.env.GROQ_MODEL || 'openai/gpt-oss-20b',
      'openai/gpt-oss-20b',
      'openai/gpt-oss-120b',
      'qwen/qwen3.8-27b',
    ]),
  ];

  for (const m of groqModels) {
    try {
      return await callGroqModel(m, systemPrompt, messages);
    } catch (groqErr) {
      console.warn(`[LLM] Groq model ${m} failed:`, groqErr.message);
    }
  }

  // Tier 3: Guaranteed grounded retrieval-only fallback (never fails!)
  return buildRetrievalOnlyReply({ matchedProducts, kbEntries });
}
