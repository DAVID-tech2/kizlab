import { useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { CheckCircle2, Mail, MessageCircle, Phone } from 'lucide-react';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { CONTACT_INFO } from '../lib/disciplines';
import { CountryFlag } from '../components/CountryFlag';

export default function ContactPage() {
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

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'inquiries'), {
        name: form.name.trim(),
        organization: form.organization.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        region: form.region,
        message: form.message.trim(),
        items: [],
        status: 'new',
        userId: user ? user.uid : null,
        createdAt: serverTimestamp(),
      });
      setSubmitted(true);
      setForm({ name: '', organization: '', email: '', phone: '', region: 'Uganda', message: '' });
    } catch (err) {
      setError(err.message || 'Unable to submit request.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-surface">
      <section className="bg-navy text-white py-14 border-b border-coral/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2">
          <p className="text-xs font-extrabold uppercase tracking-widest text-coral">
            {dict.contact.eyebrow}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold">{dict.contact.title}</h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl">{dict.contact.subtitle}</p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-4">
          <a href={CONTACT_INFO.phoneHref} className="flex items-center gap-4 p-5 rounded-2xl bg-white border border-navy/10 shadow-glass hover:border-crimson transition-colors">
            <div className="w-12 h-12 rounded-xl bg-navy text-white flex items-center justify-center shrink-0">
              <Phone className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold uppercase text-slate-500">{dict.contact.phoneLabel}</div>
              <div className="text-lg font-extrabold text-navy">{CONTACT_INFO.phoneDisplay}</div>
            </div>
          </a>

          <a
            href={CONTACT_INFO.whatsappHref}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-4 p-5 rounded-2xl bg-white border border-navy/10 shadow-glass hover:border-crimson transition-colors"
          >
            <div className="w-12 h-12 rounded-xl bg-crimson text-white flex items-center justify-center shrink-0">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold uppercase text-slate-500">{dict.contact.whatsappLabel}</div>
              <div className="text-lg font-extrabold text-navy">{CONTACT_INFO.whatsappDisplay}</div>
            </div>
          </a>

          <a href={CONTACT_INFO.emailHref} className="flex items-center gap-4 p-5 rounded-2xl bg-white border border-navy/10 shadow-glass hover:border-crimson transition-colors">
            <div className="w-12 h-12 rounded-xl bg-rose-tint text-crimson border border-coral/40 flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold uppercase text-slate-500">{dict.contact.emailLabel}</div>
              <div className="text-lg font-extrabold text-navy truncate">{CONTACT_INFO.email}</div>
            </div>
          </a>

          <div className="p-5 rounded-2xl bg-white border border-navy/10 shadow-glass space-y-3">
            <div className="text-xs font-bold uppercase text-crimson">Headquarters Address</div>
            <div className="text-sm font-extrabold text-navy">{CONTACT_INFO.address}</div>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-navy text-white text-xs font-bold">
                <CountryFlag code="UG" className="w-4 h-3 rounded-[2px]" /> Uganda (HQ)
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface text-navy border border-navy/10 text-xs font-semibold">
                <CountryFlag code="CD" className="w-4 h-3 rounded-[2px]" /> DRC
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface text-navy border border-navy/10 text-xs font-semibold">
                <CountryFlag code="SS" className="w-4 h-3 rounded-[2px]" /> South Sudan
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-navy/10 shadow-glass overflow-hidden">
            <div className="px-5 py-3 flex items-center justify-between border-b border-navy/10">
              <span className="text-xs font-extrabold text-navy">Find Us in Jinja City</span>
              <a
                href={CONTACT_INFO.mapDirectionsUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-bold text-crimson hover:text-crimson-dark"
              >
                Open in Google Maps →
              </a>
            </div>
            <iframe
              title="KIZLAB Map — Gabula Road, Jinja City, Uganda"
              src={CONTACT_INFO.mapEmbedUrl}
              className="w-full h-64 border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-3xl bg-white border border-navy/10 shadow-glass p-6 sm:p-8">
            {submitted ? (
              <div className="py-12 text-center space-y-3">
                <CheckCircle2 className="w-14 h-14 text-crimson mx-auto" />
                <h2 className="text-2xl font-extrabold text-navy">{dict.contact.successTitle}</h2>
                <p className="text-sm text-slate-600 max-w-md mx-auto">{dict.contact.successDesc}</p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-4 px-5 py-2.5 rounded-xl bg-navy text-white text-xs font-bold"
                >
                  Submit Another Request
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="text-xl font-extrabold text-navy">{dict.contact.formTitle}</h2>
                {error && (
                  <div className="p-3 rounded-xl bg-rose-tint border border-coral text-xs text-crimson">
                    {error}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    placeholder={dict.contact.name}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-navy/15 bg-white text-sm text-navy focus:outline-none focus:ring-2 focus:ring-crimson/40"
                  />
                  <input
                    type="text"
                    placeholder={dict.contact.organization}
                    value={form.organization}
                    onChange={(e) => setForm({ ...form, organization: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-navy/15 bg-white text-sm text-navy focus:outline-none focus:ring-2 focus:ring-crimson/40"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="email"
                    required
                    placeholder={dict.contact.email}
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-navy/15 bg-white text-sm text-navy focus:outline-none focus:ring-2 focus:ring-crimson/40"
                  />
                  <input
                    type="tel"
                    required
                    placeholder={dict.contact.phone}
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-navy/15 bg-white text-sm text-navy focus:outline-none focus:ring-2 focus:ring-crimson/40"
                  />
                </div>
                <select
                  value={form.region}
                  onChange={(e) => setForm({ ...form, region: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-navy/15 bg-white text-sm text-navy focus:outline-none focus:ring-2 focus:ring-crimson/40"
                >
                  <option value="Uganda">Uganda (Main Branch &amp; Nationwide Delivery)</option>
                  <option value="Democratic Republic of the Congo (DRC)">
                    Democratic Republic of the Congo (Cross-Border Supply from Uganda)
                  </option>
                  <option value="South Sudan">South Sudan (Cross-Border Supply from Uganda)</option>
                </select>
                <textarea
                  rows={5}
                  required
                  placeholder={dict.contact.message}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-navy/15 bg-white text-sm text-navy focus:outline-none focus:ring-2 focus:ring-crimson/40"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 rounded-xl bg-crimson hover:bg-crimson-dark text-white text-sm font-bold transition-colors disabled:opacity-60"
                >
                  {submitting ? dict.contact.submitting : dict.contact.submit}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
