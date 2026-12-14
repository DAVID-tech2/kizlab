import { useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { CheckCircle2, Globe2, Mail, MessageCircle, Phone } from 'lucide-react';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { CONTACT_INFO } from '../lib/disciplines';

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
    <div className="min-h-screen bg-gradient-to-b from-tint/35 via-white to-white">
      <section className="bg-navy text-white py-14 border-b border-aqua/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2">
          <p className="text-xs font-extrabold uppercase tracking-widest text-aqua">
            {dict.contact.eyebrow}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold">{dict.contact.title}</h1>
          <p className="text-sm sm:text-base text-white/75 max-w-2xl">{dict.contact.subtitle}</p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-4">
          <a href={CONTACT_INFO.phoneHref} className="flex items-center gap-4 p-5 rounded-2xl glass-card hover:border-medical">
            <div className="w-12 h-12 rounded-xl bg-navy text-aqua flex items-center justify-center shrink-0">
              <Phone className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold uppercase text-medical">{dict.contact.phoneLabel}</div>
              <div className="text-lg font-extrabold text-navy">{CONTACT_INFO.phoneDisplay}</div>
            </div>
          </a>

          <a
            href={CONTACT_INFO.whatsappHref}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-4 p-5 rounded-2xl glass-card hover:border-emerald-500"
          >
            <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold uppercase text-emerald-700">{dict.contact.whatsappLabel}</div>
              <div className="text-lg font-extrabold text-navy">{CONTACT_INFO.whatsappDisplay}</div>
            </div>
          </a>

          <a href={CONTACT_INFO.emailHref} className="flex items-center gap-4 p-5 rounded-2xl glass-card hover:border-medical">
            <div className="w-12 h-12 rounded-xl bg-medical text-white flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold uppercase text-medical">{dict.contact.emailLabel}</div>
              <div className="text-lg font-extrabold text-navy">{CONTACT_INFO.email}</div>
            </div>
          </a>

          <div className="flex items-center gap-4 p-5 rounded-2xl glass-tint">
            <div className="w-12 h-12 rounded-xl bg-white text-medical flex items-center justify-center shrink-0 border border-aqua/40">
              <Globe2 className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold uppercase text-medical">{dict.contact.coverageLabel}</div>
              <div className="text-sm font-bold text-navy">
                Uganda · Democratic Republic of the Congo · South Sudan
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-3xl glass-card p-6 sm:p-8">
            {submitted ? (
              <div className="py-12 text-center space-y-3">
                <CheckCircle2 className="w-14 h-14 text-medical mx-auto" />
                <h2 className="text-2xl font-extrabold text-navy">{dict.contact.successTitle}</h2>
                <p className="text-sm text-navy/75 max-w-md mx-auto">{dict.contact.successDesc}</p>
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
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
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
                    className="w-full px-4 py-3 rounded-xl border border-medical/25 bg-white text-sm text-navy focus:outline-none focus:ring-2 focus:ring-aqua"
                  />
                  <input
                    type="text"
                    placeholder={dict.contact.organization}
                    value={form.organization}
                    onChange={(e) => setForm({ ...form, organization: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-medical/25 bg-white text-sm text-navy focus:outline-none focus:ring-2 focus:ring-aqua"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="email"
                    required
                    placeholder={dict.contact.email}
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-medical/25 bg-white text-sm text-navy focus:outline-none focus:ring-2 focus:ring-aqua"
                  />
                  <input
                    type="tel"
                    required
                    placeholder={dict.contact.phone}
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-medical/25 bg-white text-sm text-navy focus:outline-none focus:ring-2 focus:ring-aqua"
                  />
                </div>
                <select
                  value={form.region}
                  onChange={(e) => setForm({ ...form, region: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-medical/25 bg-white text-sm text-navy focus:outline-none focus:ring-2 focus:ring-aqua"
                >
                  <option value="Uganda">Uganda</option>
                  <option value="Democratic Republic of the Congo (DRC)">
                    Democratic Republic of the Congo (DRC)
                  </option>
                  <option value="South Sudan">South Sudan</option>
                </select>
                <textarea
                  rows={5}
                  required
                  placeholder={dict.contact.message}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-medical/25 bg-white text-sm text-navy focus:outline-none focus:ring-2 focus:ring-aqua"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 rounded-xl bg-navy hover:bg-medical text-white text-sm font-bold transition-colors disabled:opacity-60"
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
