import { useEffect, useRef, useState } from 'react';
import { Loader2, MessageCircle, Send, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { API_BASE_URL } from '../lib/firebase';
import { CONTACT_INFO } from '../lib/disciplines';

function KizlabAiOrbIcon({ className = 'w-7 h-7' }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      {/* Outer sleek orbit ring */}
      <circle cx="20" cy="20" r="15.5" stroke="currentColor" strokeOpacity="0.32" strokeWidth="1.5" strokeDasharray="4 3" />
      {/* Chat / assistant silhouette halo */}
      <path
        d="M20 7.5C12.82 7.5 7 12.65 7 19C7 22.05 8.35 24.82 10.55 26.86L9.4 31.6L14.45 29.75C16.17 30.24 18.04 30.5 20 30.5C27.18 30.5 33 25.35 33 19C33 12.65 27.18 7.5 20 7.5Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Crisp 4-point AI star core */}
      <path
        d="M20 12.2L21.65 17.35L26.8 19L21.65 20.65L20 25.8L18.35 20.65L13.2 19L18.35 17.35L20 12.2Z"
        fill="currentColor"
      />
      {/* Secondary micro-spark */}
      <circle cx="26.5" cy="13.2" r="1.5" fill="#FDA4AF" />
    </svg>
  );
}

export default function AIReceptionist() {
  const { language, dict } = useLanguage();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [waking, setWaking] = useState(false);
  const [messages, setMessages] = useState([{ role: 'assistant', content: dict.ai.welcome }]);
  const endRef = useRef(null);

  // Silently wake up Render backend on page load & keep warm while browsing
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

  async function sendMessage(text) {
    const trimmed = String(text || '').trim();
    if (!trimmed || loading) return;

    const nextMessages = [...messages, { role: 'user', content: trimmed }];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);
    setWaking(false);

    const wakeTimer = setTimeout(() => setWaking(true), 4500);

    try {
      let res = null;
      let data = null;
      let lastErr = null;

      // Up to 3 attempts with progressive backoff to survive Render free-tier cold starts smoothly
      for (let attempt = 1; attempt <= 3; attempt++) {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 45000);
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
          if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
          lastErr = null;
          break;
        } catch (err) {
          clearTimeout(timeout);
          lastErr = err;
          if (attempt < 3) {
            setWaking(true);
            await new Promise((r) => setTimeout(r, attempt * 3000));
          }
        }
      }

      if (lastErr) throw lastErr;

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.reply,
          matchedProducts: data.matchedProducts || [],
        },
      ]);
    } catch (err) {
      console.error('[KIZLAB AI Receptionist]', err);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `The assistant is taking longer than usual to wake up—please tap send again in a few seconds, or reach KIZLAB directly at ${CONTACT_INFO.phoneDisplay}, WhatsApp ${CONTACT_INFO.whatsappDisplay}, or ${CONTACT_INFO.email}.`,
        },
      ]);
    } finally {
      clearTimeout(wakeTimer);
      setWaking(false);
      setLoading(false);
    }
  }

  return (
    <>
      {/* Circular Floating Action Buttons (Bottom Right) */}
      <div className="fixed bottom-5 right-4 sm:right-5 z-40 flex flex-col items-center gap-3.5">
        {/* Circular WhatsApp Button (WhatsApp Green) */}
        <a
          href={CONTACT_INFO.whatsappHref}
          target="_blank"
          rel="noreferrer"
          aria-label="WhatsApp KIZLAB"
          title={`WhatsApp: ${CONTACT_INFO.whatsappDisplay}`}
          className="w-[54px] h-[54px] rounded-full bg-[#25D366] hover:bg-[#1EBE57] text-white flex items-center justify-center shadow-glass-lg border-2 border-white transition-all hover:scale-105"
        >
          <MessageCircle className="w-6 h-6" />
        </a>

        {/* Sleek Circular Pulsing/Beeping AI Assistant Orb */}
        <div className="relative group flex items-center justify-center">
          {/* Hover Tooltip */}
          {!open && (
            <span className="pointer-events-none hidden sm:inline-flex items-center px-3 py-1.5 rounded-full bg-navy text-white text-[11px] font-bold shadow-glass-lg whitespace-nowrap absolute right-16 opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0 transition-all">
              Ask KIZLAB AI
            </span>
          )}
          {/* Radar Beeping Ring */}
          <span className="pointer-events-none absolute inset-0 rounded-full bg-crimson/55 animate-ai-beep" />
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label={dict.ai.title}
            title={dict.ai.title}
            className="relative w-[58px] h-[58px] rounded-full bg-gradient-to-br from-crimson via-crimson to-navy hover:from-crimson-dark hover:to-navy text-white flex items-center justify-center shadow-glass-lg border-2 border-white transition-transform hover:scale-105"
          >
            {open ? <X className="w-6 h-6" /> : <KizlabAiOrbIcon className="w-8 h-8" />}
            {/* Live status pulse dot */}
            <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-coral border-2 border-white animate-pulse" />
          </button>
        </div>
      </div>

      {/* Glassmorphic AI Receptionist Drawer */}
      {open && (
        <div className="fixed bottom-24 right-4 sm:right-5 z-50 w-[calc(100vw-2rem)] sm:w-[400px] h-[530px] max-h-[75vh] rounded-3xl bg-white/95 backdrop-blur-xl shadow-glass-lg border border-navy/15 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="px-5 py-4 bg-navy text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-crimson to-navy border border-coral/40 flex items-center justify-center shadow-sm">
                <KizlabAiOrbIcon className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold leading-tight">{dict.ai.title}</h3>
                <p className="text-[11px] text-coral">{dict.ai.subtitle}</p>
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
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'bg-navy text-white rounded-br-sm'
                      : 'bg-white text-navy border border-navy/10 shadow-sm rounded-bl-sm'
                  }`}
                >
                  {m.content}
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
                <span>{waking ? 'Waking up KIZLAB AI server (first request takes ~15s)...' : 'KIZLAB AI is typing...'}</span>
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
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-surface border border-navy/15 text-xs text-navy focus:outline-none focus:ring-2 focus:ring-crimson/40"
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
