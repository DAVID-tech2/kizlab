import { useEffect, useRef, useState } from 'react';
import { Headphones, Loader2, Send, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { API_BASE_URL } from '../lib/firebase';
import { CONTACT_INFO } from '../lib/disciplines';
import { loadCatalog } from '../lib/catalog';

async function buildLocalSmartReply(queryText, language = 'en') {
  const q = String(queryText || '').toLowerCase();
  const tokens = q.replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/).filter((w) => w.length >= 3);
  const { products } = await loadCatalog().catch(() => ({ products: [] }));

  const matched = products
    .map((p) => {
      const hay = `${p.name} ${p.model || ''} ${p.category || ''} ${p.disciplineLabel || ''} ${p.summary || ''}`.toLowerCase();
      let score = 0;
      for (const tok of tokens) {
        if (hay.includes(tok)) score += tok.length >= 4 ? 3 : 1;
      }
      return { p, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((x) => x.p);

  if (matched.length > 0) {
    const list = matched
      .map((p) => `• ${p.name}${p.model ? ` (Model: ${p.model})` : ''} — ${p.category}`)
      .join('\n');
    const intro =
      language === 'tr'
        ? 'KIZLAB kataloğumuzda talebinizle eşleşen sistemler:'
        : language === 'fr'
        ? 'Voici les équipements KIZLAB correspondant à votre recherche :'
        : 'Here are matching systems from our KIZLAB catalog:';
    const outro =
      language === 'tr'
        ? `Resmi kurumsal teklif ve teknik doküman için ${CONTACT_INFO.phoneDisplay}, WhatsApp (${CONTACT_INFO.whatsappDisplay}) veya ${CONTACT_INFO.email} üzerinden bize ulaşabilirsiniz.`
        : language === 'fr'
        ? `Pour un devis officiel ou une fiche technique, contactez-nous au ${CONTACT_INFO.phoneDisplay}, WhatsApp (${CONTACT_INFO.whatsappDisplay}) ou ${CONTACT_INFO.email}.`
        : `For tailored institutional pricing, datasheets, or delivery, use our Request Quote button or reach us at ${CONTACT_INFO.phoneDisplay}, WhatsApp (${CONTACT_INFO.whatsappDisplay}), or ${CONTACT_INFO.email}.`;

    return {
      reply: `${intro}\n\n${list}\n\n${outro}`,
      matchedProducts: matched.map((p) => ({ id: p.docId, name: p.name, model: p.model, category: p.category })),
    };
  }

  if (q.includes('locat') || q.includes('where') || q.includes('address') || q.includes('jinja') || q.includes('branch')) {
    return {
      reply: `KIZLAB’s headquarters is located on Gabula Road, Jinja City, Uganda. From Jinja City, we deliver nationwide across Uganda and coordinate cross-border institutional supply to the Democratic Republic of the Congo (DRC) and South Sudan.\n\n• Phone: ${CONTACT_INFO.phoneDisplay}\n• WhatsApp: ${CONTACT_INFO.whatsappDisplay}\n• Email: ${CONTACT_INFO.email}`,
      matchedProducts: [],
    };
  }

  if (q.includes('drc') || q.includes('congo') || q.includes('south sudan') || q.includes('deliver') || q.includes('ship')) {
    return {
      reply: `Yes! From our headquarters on Gabula Road, Jinja City, Uganda, KIZLAB delivers nationwide across Uganda and coordinates direct cross-border institutional supply and export logistics to the Democratic Republic of the Congo (Goma, Bukavu, Lubumbashi, Kinshasa) and South Sudan (Juba and regional health facilities).\n\nReach our team at ${CONTACT_INFO.phoneDisplay}, WhatsApp ${CONTACT_INFO.whatsappDisplay}, or ${CONTACT_INFO.email} for a tailored quotation.`,
      matchedProducts: [],
    };
  }

  if (q.includes('ceo') || q.includes('founder') || q.includes('kizza') || q.includes('who')) {
    return {
      reply: `KIZLAB was founded in 2026 in Uganda by Chief Executive Officer Mr. Kizza Isma Kinyiri. Headquartered on Gabula Road, Jinja City, Uganda, KIZLAB partners directly with Netumed (Türkiye) to bring European CE and ISO 13485 certified biomedical equipment, laboratory solutions, and technical lifecycle support to Uganda, DRC, and South Sudan.`,
      matchedProducts: [],
    };
  }

  return {
    reply: `KIZLAB supplies over 2,000 certified medical and laboratory systems (biosafety cabinets, autoclaves, PCR analyzers, centrifuges, microscopes, cold-chain freezers, and clinical diagnostics) from our headquarters on Gabula Road, Jinja City, Uganda, with delivery across Uganda, DRC, and South Sudan.\n\nAsk me about any specific equipment category or contact our team directly:\n• Phone: ${CONTACT_INFO.phoneDisplay}\n• WhatsApp: ${CONTACT_INFO.whatsappDisplay}\n• Email: ${CONTACT_INFO.email}`,
    matchedProducts: [],
  };
}

function OfficialWhatsAppIcon({ className = 'w-7 h-7' }) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" className={className} aria-hidden="true">
      <path d="M16.002 2.667C8.64 2.667 2.667 8.64 2.667 16c0 2.356.615 4.653 1.784 6.678L2.55 29.45l6.942-1.82A13.27 13.27 0 0 0 16.002 29.333C23.362 29.333 29.333 23.36 29.333 16S23.362 2.667 16.002 2.667zm0 24.444a11.08 11.08 0 0 1-5.647-1.547l-.405-.24-4.12 1.08 1.1-4.017-.264-.42A11.073 11.073 0 0 1 4.89 16c0-6.127 4.985-11.111 11.112-11.111 6.126 0 11.11 4.984 11.11 11.111 0 6.127-4.984 11.111-11.11 11.111zm6.094-8.322c-.334-.167-1.976-.975-2.282-1.087-.306-.11-.529-.167-.751.167-.223.334-.863 1.087-1.058 1.31-.195.222-.39.25-.724.083-.334-.167-1.41-.52-2.686-1.658-.993-.885-1.663-1.978-1.858-2.312-.195-.334-.021-.514.146-.68.15-.15.334-.39.501-.585.167-.195.223-.334.334-.557.111-.223.056-.418-.028-.585-.083-.167-.751-1.81-1.03-2.478-.271-.651-.547-.563-.751-.573-.194-.01-.417-.012-.64-.012s-.585.084-.891.418c-.306.334-1.17 1.142-1.17 2.785s1.198 3.23 1.365 3.453c.167.223 2.357 3.599 5.71 5.046.798.344 1.421.55 1.907.704.801.255 1.53.219 2.106.133.642-.096 1.976-.808 2.254-1.588.278-.78.278-1.448.195-1.588-.083-.139-.306-.222-.64-.39z" />
    </svg>
  );
}

const SUPPORT_COPY = {
  en: {
    title: 'KIZLAB AI Support',
    status: 'AI Assistant · Live & ready to help',
    calloutTitle: 'KIZLAB AI Assistant · Live',
    calloutBody: 'Hi! I’m KIZLAB’s AI Assistant—live 24/7 to help you with equipment, specs, quotes, or delivery.',
    typing: 'KIZLAB AI Assistant is typing...',
  },
  tr: {
    title: 'KIZLAB Yapay Zeka Destek',
    status: 'Yapay Zeka Asistanı · Çevrimiçi',
    calloutTitle: 'KIZLAB Yapay Zeka Asistanı',
    calloutBody: 'Merhaba! KIZLAB Yapay Zeka Asistanı olarak ekipman, teklif ve teslimat konusunda 7/24 yardıma hazırım.',
    typing: 'KIZLAB Yapay Zeka Asistanı yazıyor...',
  },
  fr: {
    title: 'Support IA KIZLAB',
    status: 'Assistant IA · En ligne & prêt à aider',
    calloutTitle: 'Assistant IA KIZLAB · En ligne',
    calloutBody: 'Bonjour ! Je suis l’Assistant IA KIZLAB—disponible 24h/24 pour vos équipements, devis ou livraisons.',
    typing: 'L’Assistant IA KIZLAB écrit...',
  },
};

function formatMessageText(text) {
  const cleaned = String(text || '')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^[-*_]{3,}\s*$/gm, '')
    .trim();
  const parts = cleaned.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export default function AIReceptionist() {
  const { language, dict } = useLanguage();
  const [open, setOpen] = useState(false);
  const [showCallout, setShowCallout] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([{ role: 'assistant', content: dict.ai.welcome }]);
  const endRef = useRef(null);

  const copy = SUPPORT_COPY[language] || SUPPORT_COPY.en;

  // Show a warm live-support greeting bubble shortly after visiting the site
  useEffect(() => {
    if (sessionStorage.getItem('kizlab_support_callout_dismissed')) return;
    const t = setTimeout(() => {
      setShowCallout(true);
    }, 2200);
    return () => clearTimeout(t);
  }, []);

  // Silently keep backend warm while browsing
  useEffect(() => {
    const ping = () => {
      fetch(`${API_BASE_URL}/api/health`, { method: 'GET' }).catch(() => {});
    };
    ping();
    const interval = setInterval(ping, 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (open) {
      setShowCallout(false);
      fetch(`${API_BASE_URL}/api/health`, { method: 'GET' }).catch(() => {});
    }
  }, [open]);

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].role === 'assistant') {
        return [{ role: 'assistant', content: dict.ai.welcome }];
      }
      return prev;
    });
  }, [language, dict.ai.welcome]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, open]);

  function dismissCallout(e) {
    e?.stopPropagation();
    setShowCallout(false);
    sessionStorage.setItem('kizlab_support_callout_dismissed', '1');
  }

  async function sendMessage(text) {
    const trimmed = String(text || '').trim();
    if (!trimmed || loading) return;

    const nextMessages = [...messages, { role: 'user', content: trimmed }];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      let res = null;
      let data = null;
      let lastErr = null;

      for (let attempt = 1; attempt <= 2; attempt++) {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 30000);
        try {
          res = await fetch(`${API_BASE_URL}/api/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
            body: JSON.stringify({
              message: trimmed,
              history: messages.slice(-6).map((m) => ({ role: m.role, content: m.content })),
              language,
            }),
          });
          clearTimeout(timeout);
          data = await res.json();
          if (!res.ok || !data?.reply) throw new Error(data?.error || `HTTP ${res.status}`);
          lastErr = null;
          break;
        } catch (err) {
          clearTimeout(timeout);
          lastErr = err;
          if (attempt < 2) {
            await new Promise((r) => setTimeout(r, 1200));
          }
        }
      }

      if (lastErr) {
        const localFallback = await buildLocalSmartReply(trimmed, language);
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content: localFallback.reply,
            matchedProducts: localFallback.matchedProducts,
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.reply,
          matchedProducts: data.matchedProducts || [],
        },
      ]);
    } catch {
      const localFallback = await buildLocalSmartReply(trimmed, language);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: localFallback.reply,
          matchedProducts: localFallback.matchedProducts,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {/* Circular Floating Action Buttons (Bottom Right) */}
      <div className="fixed bottom-5 right-4 sm:right-5 z-40 flex flex-col items-end gap-3.5">
        {/* Official Green WhatsApp Circle Button */}
        <a
          href={CONTACT_INFO.whatsappHref}
          target="_blank"
          rel="noreferrer"
          aria-label="WhatsApp KIZLAB"
          title={`WhatsApp: ${CONTACT_INFO.whatsappDisplay}`}
          className="w-[56px] h-[56px] rounded-full bg-[#25D366] hover:bg-[#1EBE57] text-white flex items-center justify-center shadow-glass-lg border-2 border-white transition-transform hover:scale-105"
        >
          <OfficialWhatsAppIcon className="w-7 h-7" />
        </a>

        {/* Live Customer Support Button + Proactive Greeting Callout */}
        <div className="relative flex items-center justify-end gap-3">
          {showCallout && !open && (
            <div
              onClick={() => setOpen(true)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setOpen(true)}
              className="max-w-[235px] sm:max-w-[265px] rounded-2xl bg-white/95 backdrop-blur-xl shadow-glass-lg border border-navy/15 px-3.5 py-2.5 cursor-pointer hover:border-crimson transition-all animate-modal-pop"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#25D366] animate-pulse shrink-0" />
                  <span className="text-[11px] font-extrabold text-navy">{copy.calloutTitle}</span>
                </div>
                <button
                  type="button"
                  onClick={dismissCallout}
                  aria-label="Dismiss greeting"
                  className="text-slate-400 hover:text-navy p-0.5 -mt-0.5 -mr-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="mt-1 text-[11px] text-slate-600 leading-snug">{copy.calloutBody}</p>
            </div>
          )}

          <div className="relative flex items-center justify-center shrink-0">
            <span className="pointer-events-none absolute inset-0 rounded-full bg-crimson/50 animate-ai-beep" />
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-label={copy.title}
              title={copy.title}
              className="relative w-[56px] h-[56px] rounded-full bg-gradient-to-br from-crimson to-navy hover:from-crimson-dark hover:to-navy text-white flex items-center justify-center shadow-glass-lg border-2 border-white transition-transform hover:scale-105"
            >
              {open ? <X className="w-6 h-6" /> : <Headphones className="w-6 h-6" />}
              <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[#25D366] border-2 border-white" />
            </button>
          </div>
        </div>
      </div>

      {/* Glassmorphic Live Support Drawer */}
      {open && (
        <div className="fixed bottom-24 right-4 sm:right-5 z-50 w-[calc(100vw-2rem)] sm:w-[400px] h-[530px] max-h-[75vh] rounded-3xl bg-white/95 backdrop-blur-xl shadow-glass-lg border border-navy/15 flex flex-col overflow-hidden animate-modal-pop">
          {/* Header */}
          <div className="px-5 py-4 bg-navy text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10 rounded-full bg-crimson flex items-center justify-center shadow-sm">
                <Headphones className="w-5 h-5 text-white" />
                <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#25D366] border-2 border-navy" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold leading-tight">{copy.title}</h3>
                <p className="text-[11px] text-coral flex items-center gap-1.5">{copy.status}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-surface">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'bg-navy text-white rounded-br-sm'
                      : 'bg-white text-navy border border-navy/10 shadow-sm rounded-bl-sm'
                  }`}
                >
                  {formatMessageText(m.content)}
                </div>
                {m.matchedProducts?.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1 max-w-[85%]">
                    {m.matchedProducts.slice(0, 3).map((p) => (
                      <span
                        key={p.id}
                        className="px-2 py-0.5 rounded-full bg-rose-tint text-crimson text-[10px] font-semibold border border-coral/40"
                      >
                        {p.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-xs text-crimson px-2 font-semibold">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>{copy.typing}</span>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Quick Prompts */}
          {messages.length <= 2 && (
            <div className="px-4 py-2 flex flex-wrap gap-1.5 bg-white border-t border-navy/10">
              {dict.ai.quickPrompts.map((qp, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => sendMessage(qp)}
                  className="text-[11px] font-semibold text-crimson bg-rose-tint hover:bg-crimson hover:text-white px-2.5 py-1 rounded-full border border-coral/40 transition-colors"
                >
                  {qp}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-3 bg-white border-t border-navy/10 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={dict.ai.placeholder}
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-surface border border-navy/15 text-xs sm:text-sm text-navy focus:outline-none focus:ring-2 focus:ring-crimson/40"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="w-10 h-10 rounded-xl bg-crimson hover:bg-crimson-dark text-white flex items-center justify-center disabled:opacity-50 transition-colors"
              aria-label="Send"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
