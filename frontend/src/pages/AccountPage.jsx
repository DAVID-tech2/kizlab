import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, getDocs, orderBy, query, where } from 'firebase/firestore';
import { ClipboardList, Heart, LogOut, ShieldCheck, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useQuote } from '../context/QuoteContext';
import { useLanguage } from '../context/LanguageContext';
import { db } from '../lib/firebase';

export default function AccountPage() {
  const { user, isAdmin, loading, wishlist, toggleWishlist, setAuthModalOpen, logout } = useAuth();
  const { addToQuote, setDrawerOpen } = useQuote();
  const { dict } = useLanguage();
  const [inquiries, setInquiries] = useState([]);
  const [loadingInq, setLoadingInq] = useState(true);

  useEffect(() => {
    if (!user) {
      setInquiries([]);
      setLoadingInq(false);
      return;
    }
    (async () => {
      try {
        const q = query(
          collection(db, 'inquiries'),
          where('userId', '==', user.uid),
          orderBy('createdAt', 'desc')
        );
        const snap = await getDocs(q);
        setInquiries(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch {
        setInquiries([]);
      } finally {
        setLoadingInq(false);
      }
    })();
  }, [user]);

  if (loading) {
    return <div className="max-w-5xl mx-auto p-12 text-center text-sm text-slate-500">Loading...</div>;
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <div className="rounded-3xl bg-white border border-navy/10 shadow-glass p-8 space-y-4">
          <img
            src="/kizlab-logo.jpg"
            alt="KIZLAB"
            className="w-16 h-16 mx-auto rounded-2xl object-contain bg-white p-1 border border-navy/10"
          />
          <h1 className="text-xl font-extrabold text-navy">{dict.account.myAccount}</h1>
          <p className="text-sm text-slate-600">
            Sign in to view your saved equipment wishlist and quotation history.
          </p>
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="w-full py-3 rounded-xl bg-crimson hover:bg-crimson-dark text-white text-sm font-bold"
          >
            {dict.account.signIn}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="rounded-3xl bg-white border border-navy/10 shadow-glass p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-navy">
              {user.displayName || dict.account.myAccount}
            </h1>
            <p className="text-sm text-slate-500 font-medium">{user.email}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {isAdmin && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-crimson hover:bg-crimson-dark text-white text-xs font-bold"
              >
                <ShieldCheck className="w-4 h-4" />
                {dict.account.adminDashboard}
              </Link>
            )}
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-navy/15 text-navy hover:bg-surface text-xs font-bold"
            >
              <LogOut className="w-4 h-4" />
              {dict.account.signOut}
            </button>
          </div>
        </div>

        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-crimson" />
            <h2 className="text-xl font-extrabold text-navy">
              {dict.account.savedWishlist} ({wishlist.length})
            </h2>
          </div>

          {wishlist.length === 0 ? (
            <div className="rounded-2xl bg-white border border-navy/10 shadow-glass p-8 text-center text-sm text-slate-500">
              {dict.account.emptyWishlist}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {wishlist.map((item) => (
                <div key={item.docId} className="rounded-2xl bg-white border border-navy/10 shadow-glass p-4 flex items-center gap-3.5">
                  <img
                    src={item.imageUrl || '/kizlab-logo.jpg'}
                    alt={item.name}
                    className="w-16 h-16 rounded-xl object-contain bg-surface p-1 border border-navy/10 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-navy truncate">{item.name}</p>
                    <p className="text-[11px] text-slate-500 truncate">{item.category}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          addToQuote(item);
                          setDrawerOpen(true);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-crimson text-white text-[11px] font-bold"
                      >
                        {dict.featured.requestQuote}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(item)}
                        className="p-1.5 rounded-lg text-slate-500 hover:bg-rose-tint hover:text-crimson"
                        aria-label="Remove"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-crimson" />
            <h2 className="text-xl font-extrabold text-navy">
              {dict.account.quoteHistory} ({inquiries.length})
            </h2>
          </div>

          {loadingInq ? (
            <div className="h-24 rounded-2xl bg-slate-200/70 animate-pulse" />
          ) : inquiries.length === 0 ? (
            <div className="rounded-2xl bg-white border border-navy/10 shadow-glass p-8 text-center text-sm text-slate-500">
              {dict.account.emptyQuotes}
            </div>
          ) : (
            <div className="space-y-3">
              {inquiries.map((inq) => (
                <div key={inq.id} className="rounded-2xl bg-white border border-navy/10 shadow-glass p-5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-extrabold text-navy">
                      {inq.organization || inq.region || 'Quotation Request'}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase bg-rose-tint text-crimson border border-coral/40">
                      {inq.status || 'new'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">{inq.message}</p>
                  {Array.isArray(inq.items) && inq.items.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {inq.items.map((it, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded-md bg-surface border border-navy/10 text-[11px] font-semibold text-navy"
                        >
                          {it.qty}× {it.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
