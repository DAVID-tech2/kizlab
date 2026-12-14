import { useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { CheckCircle2, ClipboardList, Minus, Plus, Trash2, X } from 'lucide-react';
import { db } from '../lib/firebase';
import { useQuote } from '../context/QuoteContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function QuoteDrawer() {
  const { items, drawerOpen, setDrawerOpen, updateQty, removeFromQuote, clearQuote } = useQuote();
  const { user } = useAuth();
  const { dict } = useLanguage();

  const [form, setForm] = useState({
    name: '',
    organization: '',
    email: '',
    phone: '',
    region: 'Uganda',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  if (!drawerOpen) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'inquiries'), {
        name: form.name.trim() || user?.displayName || 'Institutional Buyer',
        organization: form.organization.trim(),
        email: (form.email.trim() || user?.email || '').trim(),
        phone: form.phone.trim(),
        region: form.region,
        message: form.message.trim() || `Quotation request for ${items.length} equipment item(s).`,
        items: items.map((i) => ({
          docId: i.docId,
          name: i.name,
          model: i.model || '',
          qty: i.qty,
        })),
        status: 'new',
        userId: user ? user.uid : null,
        createdAt: serverTimestamp(),
      });
      setSubmitted(true);
      clearQuote();
    } catch (err) {
      setError(err.message || 'Unable to submit quotation request.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-navy/60 backdrop-blur-sm">
      <div className="w-full max-w-lg h-full bg-white shadow-glass-lg flex flex-col border-l border-navy/15 animate-drawer-right">
        {/* Header */}
        <div className="px-6 py-5 border-b border-navy/10 flex items-center justify-between bg-surface">
          <div className="flex items-center gap-2.5">
            <ClipboardList className="w-5 h-5 text-crimson" />
            <h2 className="text-lg font-extrabold text-navy">{dict.nav.quoteCart}</h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setDrawerOpen(false);
              setSubmitted(false);
            }}
            className="w-9 h-9 rounded-full bg-white hover:bg-rose-tint hover:text-crimson flex items-center justify-center text-navy border border-navy/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {submitted ? (
            <div className="rounded-2xl bg-rose-tint border border-coral/50 p-6 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-crimson mx-auto" />
              <h3 className="text-lg font-extrabold text-navy">{dict.contact.successTitle}</h3>
              <p className="text-sm text-slate-700">{dict.contact.successDesc}</p>
            </div>
          ) : (
            <>
              {items.length === 0 ? (
                <p className="text-sm text-slate-600 bg-surface rounded-2xl p-4 border border-navy/10">
                  Your quotation list is empty. Browse the catalogue to add equipment, or submit a general inquiry below.
                </p>
              ) : (
                <div className="space-y-3">
                  {items.map((item) => (
                    <div
                      key={item.docId}
                      className="flex items-center gap-3 p-3 rounded-2xl border border-navy/10 bg-white"
                    >
                      <img
                        src={item.imageUrl || '/kizlab-logo.jpg'}
                        alt={item.name}
                        className="w-14 h-14 rounded-xl object-contain bg-surface p-1 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-navy truncate">{item.name}</p>
                        {item.model && (
                          <p className="text-[11px] text-crimson truncate">{item.model}</p>
                        )}
                        <div className="mt-1.5 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => updateQty(item.docId, item.qty - 1)}
                            className="w-6 h-6 rounded-lg border border-navy/15 flex items-center justify-center text-navy hover:bg-surface"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-bold text-navy w-5 text-center">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.docId, item.qty + 1)}
                            className="w-6 h-6 rounded-lg border border-navy/15 flex items-center justify-center text-navy hover:bg-surface"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromQuote(item.docId)}
                        className="p-2 text-crimson hover:bg-rose-tint rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-3.5">
                <h3 className="text-sm font-extrabold text-navy">{dict.contact.formTitle}</h3>
                {error && (
                  <div className="p-3 rounded-xl bg-rose-tint border border-coral text-xs text-crimson">
                    {error}
                  </div>
                )}

                <input
                  type="text"
                  required
                  placeholder={dict.contact.name}
                  value={form.name || user?.displayName || ''}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-navy/15 text-sm text-navy focus:outline-none focus:ring-2 focus:ring-crimson/40"
                />
                <input
                  type="text"
                  placeholder={dict.contact.organization}
                  value={form.organization}
                  onChange={(e) => setForm({ ...form, organization: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-navy/15 text-sm text-navy focus:outline-none focus:ring-2 focus:ring-crimson/40"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="email"
                    required
                    placeholder={dict.contact.email}
                    value={form.email || user?.email || ''}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-navy/15 text-sm text-navy focus:outline-none focus:ring-2 focus:ring-crimson/40"
                  />
                  <input
                    type="tel"
                    required
                    placeholder={dict.contact.phone}
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-navy/15 text-sm text-navy focus:outline-none focus:ring-2 focus:ring-crimson/40"
                  />
                </div>
                <select
                  value={form.region}
                  onChange={(e) => setForm({ ...form, region: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-navy/15 text-sm text-navy bg-white focus:outline-none focus:ring-2 focus:ring-crimson/40"
                >
                  <option value="Uganda">Uganda</option>
                  <option value="Democratic Republic of the Congo (DRC)">
                    Democratic Republic of the Congo (DRC)
                  </option>
                  <option value="South Sudan">South Sudan</option>
                  <option value="Other East/Central Africa">Other East/Central Africa</option>
                </select>
                <textarea
                  rows={3}
                  placeholder={dict.contact.message}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-navy/15 text-sm text-navy focus:outline-none focus:ring-2 focus:ring-crimson/40"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-xl bg-crimson hover:bg-crimson-dark text-white text-sm font-bold transition-colors disabled:opacity-60"
                >
                  {submitting ? dict.contact.submitting : dict.contact.submit}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
