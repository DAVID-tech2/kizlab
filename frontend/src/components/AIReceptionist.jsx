import { useEffect, useRef, useState } from 'react';
import { Bot, Loader2, MessageCircle, Send, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { API_BASE_URL } from '../lib/firebase';
import { CONTACT_INFO } from '../lib/disciplines';

export default function AIReceptionist() {
  const { language, dict } = useLanguage();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([{ role: 'assistant', content: dict.ai.welcome }]);
  const endRef = useRef(null);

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

    try {
      let res = null;
      let data = null;
      let lastErr = null;

      for (let attempt = 1; attempt <= 2; attempt++) {
        try {
          res = await fetch(`${API_BASE_URL}/api/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              message: trimmed,
              history: messages.slice(-6).map((m) => ({ role: m.role, content: m.content })),
              language,
            }),
          });
          data = await res.json();
          if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
          lastErr = null;
          break;
        } catch (err) {
          lastErr = err;
          if (attempt === 1) await new Promise((r) => setTimeout(r, 1500));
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
          content: `Our AI Receptionist could not reach the server right now. Please reach KIZLAB directly at ${CONTACT_INFO.phoneDisplay}, WhatsApp ${CONTACT_INFO.whatsappDisplay}, or ${CONTACT_INFO.email}.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {/* Circular Floating Action Buttons (Bottom Right) */}
      <div className="fixed bottom-5 right-4 sm:right-5 z-40 flex flex-col items-center gap-3.5">
        {/* Circular WhatsApp Button */}
        <a
          href={CONTACT_INFO.whatsappHref}
          target="_blank"
          rel="noreferrer"
          aria-label="WhatsApp KIZLAB"
          title={`WhatsApp: ${CONTACT_INFO.whatsappDisplay}`}
          className="w-13 h-13 sm:w-14 sm:h-14 w-[52px] h-[52px] rounded-full bg-navy hover:bg-crimson text-white flex items-center justify-center shadow-glass-lg border border-white/20 transition-all hover:scale-105"
        >
          <MessageCircle className="w-6 h-6" />
        </a>

        {/* Circular Beeping/Pulsing AI Receptionist Button */}
        <div className="relative flex items-center justify-center">
          <span className="pointer-events-none absolute inset-0 rounded-full bg-crimson/50 animate-ai-beep" />
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label={dict.ai.title}
            title={dict.ai.title}
            className="relative w-[56px] h-[56px] rounded-full bg-crimson hover:bg-crimson-dark text-white flex items-center justify-center shadow-glass-lg border-2 border-white transition-transform hover:scale-105"
          >
            {open ? <X className="w-6 h-6" /> : <Bot className="w-6 h-6" />}
            {/* Live status pulse dot */}
            <span className="absolute top-0.5 right-0.5 w-3 h-3 rounded-full bg-coral border-2 border-crimson animate-pulse" />
          </button>
        </div>
      </div>

      {/* Glassmorphic AI Receptionist Drawer */}
      {open && (
        <div className="fixed bottom-24 right-4 sm:right-5 z-50 w-[calc(100vw-2rem)] sm:w-[400px] h-[530px] max-h-[75vh] rounded-3xl bg-white/95 backdrop-blur-xl shadow-glass-lg border border-navy/15 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="px-5 py-4 bg-navy text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-crimson flex items-center justify-center shadow-sm">
                <Bot className="w-5 h-5 text-white" />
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
                <span>KIZLAB AI...</span>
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
