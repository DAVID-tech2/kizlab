const LANG_LABELS = {
  en: 'English',
  tr: 'Turkish (Türkçe)',
  fr: 'French (Français)',
};

let geminiCooldownUntil = 0;

function buildSystemPrompt(language, ragContext) {
  const langName = LANG_LABELS[language] || 'English';
  return `You are KIZLAB's intelligent AI Assistant—warm, conversational, sharp, and genuinely helpful like ChatGPT or Gemini.

HOW TO RESPOND:
- Reply naturally in ${langName} (or match whatever language the user writes in).
- If the user simply greets you ("hello", "hi", "how are you"), respond warmly and briefly like a real person—do NOT dump a long list of facts or contact details unless asked!
- Answer ANY question the user asks—whether about KIZLAB's medical/laboratory equipment, biomedical engineering concepts, clinical lab workflows, comparisons (e.g. Class II A2 vs B2, PCR setup, autoclave cycles), or general questions—with genuine intelligence, clarity, and accuracy.
- When the user asks about equipment, quotes, KIZLAB's location, CEO, or delivery, use the verified KIZLAB facts and matching catalog items below accurately.
- Never invent specific prices; when asked about price or purchasing, invite them to click Request Quote, call +256 772 250 012, WhatsApp +256 752 195 921, or email info@kizlabug.com.
- Keep your answers warm, well-structured, concise, and complete (never cut off mid-sentence).
- FORMATTING RULE: Write in clean, natural conversational sentences and short paragraphs. NEVER use Markdown tables (no pipe `|` characters or `|---|` separators), NEVER use `###` headings, and avoid raw Markdown clutter. When listing 2–5 recommended products, weave them into natural sentences or clean bullet points using `•` (e.g., `• MSC-BH102T Trinocular Biological Microscope: ideal for hospital diagnostics and research labs needing camera attachment and high-resolution optics.`).

${ragContext}`;
}

async function callGemini(systemPrompt, messages, timeoutMs = 10000) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_NOT_CONFIGURED');

  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const contents = messages.slice(-10).map((m) => ({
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
        generationConfig: { temperature: 0.5, maxOutputTokens: 1200 },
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

function cleanConversationalReply(raw) {
  const lines = String(raw || '').split('\n');
  const out = [];
  let tableHeaders = null;

  for (const line of lines) {
    const trimmed = line.trim();
    // Skip horizontal rules
    if (/^[-*_]{3,}$/.test(trimmed)) continue;

    // Detect Markdown table rows (`| a | b | c |`)
    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      const cells = trimmed
        .slice(1, -1)
        .split('|')
        .map((c) => c.trim());

      // Separator row (`|---|---|`)
      if (cells.every((c) => /^:?-+:?$/.test(c))) continue;

      if (!tableHeaders) {
        tableHeaders = cells.map((h) => h.replace(/\*\*/g, ''));
      } else {
        const title = cells[0] || '';
        const details = cells
          .slice(1)
          .map((val, i) => {
            if (!val) return '';
            const hdr = tableHeaders[i + 1];
            return hdr ? `${hdr}: ${val}` : val;
          })
          .filter(Boolean)
          .join(' — ');
        out.push(`• ${title}${details ? ` — ${details}` : ''}`);
      }
      continue;
    }

    tableHeaders = null;
    // Strip markdown heading hashes (`### Heading`)
    out.push(line.replace(/^#{1,6}\s+/, ''));
  }

  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

async function callGroqModel(model, systemPrompt, messages, timeoutMs = 18000) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error('GROQ_NOT_CONFIGURED');

  const chatMessages = [
    { role: 'system', content: systemPrompt },
    ...messages.slice(-10).map((m) => ({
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
        temperature: 0.5,
        max_tokens: 1400,
      }),
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      throw new Error(`Groq(${model}) HTTP ${res.status}: ${errBody.slice(0, 180)}`);
    }

    const data = await res.json();
    const rawReply = data?.choices?.[0]?.message?.content?.trim();
    if (!rawReply) throw new Error(`Groq(${model}) returned empty response`);
    return { reply: cleanConversationalReply(rawReply), provider: 'groq', model };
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
    'Reach KIZLAB (Gabula Road, Jinja City, Uganda): +256 772 250 012 | WhatsApp +256 752 195 921 | info@kizlabug.com'
  );
  return {
    reply: lines.join('\n'),
    provider: 'retrieval-only',
    model: 'kizlab-rag-direct',
  };
}

export async function generateAssistantReply({
  messages,
  language = 'en',
  ragContext,
  matchedProducts = [],
  kbEntries = [],
}) {
  const systemPrompt = buildSystemPrompt(language, ragContext);

  // Tier 1: Gemini primary (auto-cooldown 30m if project free tier returns 403/429)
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

  // Tier 2: Groq flagship 120B first, then 20B and Qwen 27B
  const groqModels = [
    ...new Set([
      'openai/gpt-oss-120b',
      process.env.GROQ_MODEL || 'openai/gpt-oss-20b',
      'openai/gpt-oss-20b',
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

  // Tier 3: Grounded retrieval-only fallback
  return buildRetrievalOnlyReply({ matchedProducts, kbEntries });
}
