import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ClipboardList,
  Globe,
  Menu,
  ShieldCheck,
  User,
  X,
  Phone,
  LogOut,
  Heart,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useQuote } from '../context/QuoteContext';
import { CONTACT_INFO } from '../lib/disciplines';

const LANGS = [
  { code: 'en', label: 'EN', full: 'English' },
  { code: 'tr', label: 'TR', full: 'Türkçe' },
  { code: 'fr', label: 'FR', full: 'Français' },
];

export default function Navbar() {
  const { language, setLanguage, dict } = useLanguage();
  const { user, isAdmin, setAuthModalOpen, logout, wishlist } = useAuth();
  const { totalCount, setDrawerOpen } = useQuote();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const navigate = useNavigate();

  const navItems = [
    { to: '/', label: dict.nav.overview, end: true },
    { to: '/catalogue', label: dict.nav.catalogue },
    { to: '/services', label: dict.nav.services },
    { to: '/regions', label: dict.nav.regions },
    { to: '/about', label: dict.nav.about },
    { to: '/contact', label: dict.nav.contact },
  ];

  function handleAccountClick() {
    if (!user) {
      setAuthModalOpen(true);
    } else {
      setAccountMenuOpen((o) => !o);
    }
  }

  return (
    <header className="sticky top-0 z-40 glass-nav">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-3">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3 shrink-0 group">
            <img
              src="/kizlab-logo.jpg"
              alt="KIZLAB Logo"
              className="h-12 w-12 rounded-xl object-contain bg-white p-1 border border-medical/15 shadow-sm group-hover:scale-105 transition-transform"
            />
            <div className="leading-tight">
              <div className="text-xl font-extrabold tracking-tight text-navy">KIZLAB</div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-medical hidden sm:block">
                {dict.brandTagline}
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `px-3.5 py-2 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-navy text-white shadow-sm'
                      : 'text-navy/80 hover:text-navy hover:bg-tint/70'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Right Controls: Language Switcher, Quote Cart, Account Icon */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Quick Phone on XL */}
            <a
              href={CONTACT_INFO.phoneHref}
              className="hidden xl:inline-flex items-center gap-1.5 text-xs font-semibold text-medical hover:text-navy px-2.5 py-1.5 rounded-lg bg-tint/60 border border-aqua/40"
            >
              <Phone className="w-3.5 h-3.5" />
              {CONTACT_INFO.phoneDisplay}
            </a>

            {/* 3-Language Switcher (EN / TR / FR) */}
            <div
              className="inline-flex items-center rounded-xl bg-white/80 border border-medical/20 p-0.5 shadow-sm"
              role="group"
              aria-label="Language Switcher"
            >
              <Globe className="w-3.5 h-3.5 text-medical ml-1.5 mr-1 hidden sm:block" />
              {LANGS.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLanguage(l.code)}
                  title={l.full}
                  className={`px-2 py-1 rounded-lg text-xs font-bold transition-colors ${
                    language === l.code
                      ? 'bg-medical text-white'
                      : 'text-navy/70 hover:text-navy hover:bg-tint/60'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>

            {/* Quote Cart Button */}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="relative inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-tint/75 hover:bg-aqua/35 border border-aqua/50 text-navy text-xs sm:text-sm font-semibold transition-colors"
              aria-label={dict.nav.quoteCart}
            >
              <ClipboardList className="w-4 h-4 text-medical" />
              <span className="hidden md:inline">{dict.nav.quoteCart}</span>
              {totalCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-navy text-white text-[11px] font-bold">
                  {totalCount}
                </span>
              )}
            </button>

            {/* Account Icon (Top Right) */}
            <div className="relative">
              <button
                type="button"
                onClick={handleAccountClick}
                className={`inline-flex items-center justify-center w-10 h-10 rounded-xl border transition-all ${
                  user
                    ? 'bg-navy text-white border-navy shadow-sm'
                    : 'bg-white/90 text-navy border-medical/25 hover:border-medical hover:bg-tint/60'
                }`}
                aria-label={dict.nav.account}
                title={user ? user.email : dict.nav.account}
              >
                {user ? (
                  <span className="text-xs font-bold uppercase">
                    {(user.displayName || user.email || 'U').slice(0, 2)}
                  </span>
                ) : (
                  <User className="w-4 h-4" />
                )}
              </button>

              {user && accountMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setAccountMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-60 rounded-2xl glass-card p-2 z-50 border border-medical/20">
                    <div className="px-3 py-2 border-b border-medical/10">
                      <p className="text-xs font-bold text-navy truncate">
                        {user.displayName || 'KIZLAB Account'}
                      </p>
                      <p className="text-[11px] text-navy/65 truncate">{user.email}</p>
                    </div>
                    <div className="py-1 space-y-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          navigate('/account');
                        }}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-navy hover:bg-tint/70"
                      >
                        <span className="flex items-center gap-2">
                          <Heart className="w-3.5 h-3.5 text-medical" />
                          {dict.account.myAccount}
                        </span>
                        {wishlist.length > 0 && (
                          <span className="px-1.5 py-0.5 rounded-full bg-tint text-medical text-[10px] font-bold">
                            {wishlist.length}
                          </span>
                        )}
                      </button>

                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => {
                            setAccountMenuOpen(false);
                            navigate('/admin');
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-medical hover:bg-tint/70"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          {dict.nav.adminPanel}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={async () => {
                          setAccountMenuOpen(false);
                          await logout();
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-700 hover:bg-rose-50"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        {dict.account.signOut}
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Mobile menu toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-medical/20 bg-white/80 text-navy"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-medical/15 bg-white/95 backdrop-blur-xl px-4 py-4 space-y-1.5">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block px-4 py-2.5 rounded-xl text-sm font-semibold ${
                  isActive ? 'bg-navy text-white' : 'text-navy hover:bg-tint/60'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          {isAdmin && (
            <NavLink
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className="block px-4 py-2.5 rounded-xl text-sm font-bold text-medical bg-tint/60"
            >
              {dict.nav.adminPanel}
            </NavLink>
          )}
        </div>
      )}
    </header>
  );
}
