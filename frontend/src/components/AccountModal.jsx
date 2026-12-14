import { useState } from 'react';
import { Lock, Mail, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function AccountModal() {
  const { authModalOpen, setAuthModalOpen, signInEmail, signUpEmail, signInGoogle } = useAuth();
  const { dict } = useLanguage();
  const [mode, setMode] = useState('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!authModalOpen) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'signin') {
        await signInEmail(email.trim(), password);
      } else {
        await signUpEmail(name.trim(), email.trim(), password);
      }
      setName('');
      setEmail('');
      setPassword('');
    } catch (err) {
      setError(err.message?.replace('Firebase: ', '') || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogle() {
    setError('');
    setSubmitting(true);
    try {
      await signInGoogle();
    } catch (err) {
      setError(err.message?.replace('Firebase: ', '') || 'Google sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/60 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-3xl bg-white/95 backdrop-blur-xl shadow-glass-lg border border-navy/15 p-6 sm:p-8 animate-modal-pop">
        <button
          type="button"
          onClick={() => setAuthModalOpen(false)}
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-surface hover:bg-rose-tint flex items-center justify-center text-navy hover:text-crimson"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <img
            src="/kizlab-logo.jpg"
            alt="KIZLAB"
            className="w-11 h-11 rounded-xl object-contain border border-navy/10 p-1 bg-white"
          />
          <div>
            <h2 className="text-xl font-extrabold text-navy">
              {mode === 'signin' ? dict.account.signIn : dict.account.createAccount}
            </h2>
            <p className="text-xs text-crimson font-semibold">KIZLAB Account</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-surface border border-navy/10 mb-5">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setError('');
            }}
            className={`py-2 rounded-lg text-xs font-bold transition-colors ${
              mode === 'signin' ? 'bg-navy text-white shadow-sm' : 'text-slate-600 hover:text-navy'
            }`}
          >
            {dict.account.signIn}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError('');
            }}
            className={`py-2 rounded-lg text-xs font-bold transition-colors ${
              mode === 'signup' ? 'bg-navy text-white shadow-sm' : 'text-slate-600 hover:text-navy'
            }`}
          >
            {dict.account.createAccount}
          </button>
        </div>

        {error && (
          <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-rose-tint border border-coral text-xs text-crimson font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-semibold text-navy mb-1">
                {dict.account.fullName}
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-navy/15 text-sm text-navy focus:outline-none focus:ring-2 focus:ring-crimson/40"
                  placeholder="Dr. Sarah Namukasa"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-navy mb-1">
              {dict.account.email}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-navy/15 text-sm text-navy focus:outline-none focus:ring-2 focus:ring-crimson/40"
                placeholder="name@hospital.org"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy mb-1">
              {dict.account.password}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-navy/15 text-sm text-navy focus:outline-none focus:ring-2 focus:ring-crimson/40"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-crimson hover:bg-crimson-dark text-white text-sm font-bold transition-colors disabled:opacity-60"
          >
            {submitting
              ? '...'
              : mode === 'signin'
              ? dict.account.signIn
              : dict.account.createAccount}
          </button>
        </form>

        <div className="my-4 flex items-center gap-3">
          <div className="h-px flex-1 bg-navy/10" />
          <span className="text-[11px] font-semibold text-slate-400 uppercase">or</span>
          <div className="h-px flex-1 bg-navy/10" />
        </div>

        <button
          type="button"
          disabled={submitting}
          onClick={handleGoogle}
          className="w-full py-2.5 px-4 rounded-xl border border-navy/15 hover:bg-surface text-navy text-xs font-bold flex items-center justify-center gap-2 transition-colors"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z" />
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z" />
            <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z" />
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z" />
          </svg>
          {dict.account.continueGoogle}
        </button>
      </div>
    </div>
  );
}
