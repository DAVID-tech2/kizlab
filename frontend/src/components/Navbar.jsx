import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Globe,
  Heart,
  LogOut,
  Menu,
  Phone,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useQuote } from '../context/QuoteContext';
import { CONTACT_INFO } from '../lib/disciplines';
import { loadCatalog } from '../lib/catalog';

const LANGS = [
  { code: 'en', full: 'English' },
  { code: 'tr', full: 'Türkçe' },
  { code: 'fr', full: 'Français' },
];

export default function Navbar() {
  const { language, setLanguage, dict } = useLanguage();
  const { user, isAdmin, setAuthModalOpen, logout, wishlist } = useAuth();
  const { totalCount, setDrawerOpen } = useQuote();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileCatOpen, setMobileCatOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [activeCatSlug, setActiveCatSlug] = useState(null);
  const [catalogData, setCatalogData] = useState({ categories: [], products: [] });
  const navigate = useNavigate();

  useEffect(() => {
    loadCatalog().then((data) => {
      setCatalogData(data);
      if (data.categories?.length) {
        setActiveCatSlug(data.categories[0].slug);
      }
    });
  }, []);

  const productsByCategory = useMemo(() => {
    const map = {};
    for (const p of catalogData.products || []) {
      const slug = p.categorySlug || 'other';
      if (!map[slug]) map[slug] = [];
      if (map[slug].length < 12) map[slug].push(p);
    }
    return map;
  }, [catalogData.products]);

  const currentLang = LANGS.find((l) => l.code === language) || LANGS[0];
  const activeCat =
    catalogData.categories.find((c) => c.slug === activeCatSlug) ||
    catalogData.categories[0] ||
    null;
  const activeCatProducts = activeCat ? productsByCategory[activeCat.slug] || [] : [];

  const navAfterCatalogue = [
    { to: '/services', label: dict.nav.services },
    { to: '/regions', label: dict.nav.regions },
    { to: '/blog', label: dict.nav.blog || 'Blog' },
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
    <header className="sticky top-0 z-40 glass-nav w-full">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-2">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2 sm:gap-2.5 shrink-0 min-w-0 group">
            <img
              src="/kizlab-logo.jpg"
              alt="KIZLAB Logo"
              className="h-10 w-10 sm:h-11 sm:w-11 rounded-xl object-contain bg-white p-0.5 border border-navy/10 shadow-sm shrink-0"
            />
            <div className="leading-tight">
              <div className="text-base sm:text-xl font-extrabold tracking-tight text-navy">KIZLAB</div>
              <div className="text-[9px] font-semibold uppercase tracking-wider text-slate-500 hidden xl:block">
                {dict.brandTagline}
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `px-3 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${
                  isActive ? 'bg-navy text-white shadow-sm' : 'text-navy/80 hover:text-crimson hover:bg-rose-tint/60'
                }`
              }
            >
              {dict.nav.overview}
            </NavLink>

            {/* Catalogue Mega-Dropdown Trigger */}
            <div
              className="relative"
              onMouseEnter={() => setMegaOpen(true)}
              onMouseLeave={() => setMegaOpen(false)}
            >
              <button
                type="button"
                onClick={() => setMegaOpen((o) => !o)}
                className={`inline-flex items-center gap-1 px-3 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${
                  megaOpen
                    ? 'bg-crimson text-white shadow-sm'
                    : 'text-navy/80 hover:text-crimson hover:bg-rose-tint/60'
                }`}
              >
                <span>{dict.nav.catalogue}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${megaOpen ? 'rotate-180' : ''}`} />
              </button>

              {megaOpen && (
                <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2 w-[780px] max-w-[92vw] z-50 animate-dropdown-in">
                  <div className="rounded-2xl bg-white/98 backdrop-blur-xl shadow-glass-lg border border-navy/10 overflow-hidden grid grid-cols-12 h-[440px]">
                    {/* Left Column: All Categories */}
                    <div className="col-span-5 border-r border-navy/10 bg-surface overflow-y-auto p-2 space-y-0.5">
                      <Link
                        to="/catalogue"
                        onClick={() => setMegaOpen(false)}
                        className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-extrabold text-crimson hover:bg-rose-tint mb-1"
                      >
                        <span>All Equipment Categories ({catalogData.categories.length})</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                      {catalogData.categories.map((cat) => {
                        const isSelected = activeCat?.slug === cat.slug;
                        return (
                          <button
                            key={cat.slug}
                            type="button"
                            onMouseEnter={() => setActiveCatSlug(cat.slug)}
                            onClick={() => {
                              setMegaOpen(false);
                              navigate(`/catalogue?cat=${cat.slug}`);
                            }}
                            className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-xs font-semibold transition-colors ${
                              isSelected
                                ? 'bg-navy text-white'
                                : 'text-navy/80 hover:bg-white hover:text-crimson'
                            }`}
                          >
                            <span className="truncate">{cat.name}</span>
                            <span className="flex items-center gap-1 shrink-0">
                              <span
                                className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                                  isSelected ? 'bg-white/15 text-coral' : 'bg-slate-200/70 text-slate-600'
                                }`}
                              >
                                {cat.productCount}
                              </span>
                              <ChevronRight className="w-3 h-3 opacity-60" />
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Right Column: Products under selected Category */}
                    <div className="col-span-7 p-4 overflow-y-auto flex flex-col justify-between bg-white">
                      <div>
                        <div className="flex items-center justify-between pb-3 mb-3 border-b border-navy/10">
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-crimson">
                              {activeCat?.disciplineLabel}
                            </p>
                            <h3 className="text-sm font-extrabold text-navy">{activeCat?.name}</h3>
                          </div>
                          {activeCat && (
                            <Link
                              to={`/catalogue?cat=${activeCat.slug}`}
                              onClick={() => setMegaOpen(false)}
                              className="text-xs font-bold text-crimson hover:text-crimson-dark inline-flex items-center gap-1"
                            >
                              View all <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          )}
                        </div>

                        <div className="grid grid-cols-1 gap-1.5">
                          {activeCatProducts.map((prod) => (
                            <Link
                              key={prod.docId}
                              to={`/catalogue?cat=${activeCat?.slug}&q=${encodeURIComponent(prod.model || prod.name.slice(0, 30))}`}
                              onClick={() => setMegaOpen(false)}
                              className="flex items-center gap-3 p-2 rounded-xl hover:bg-surface border border-transparent hover:border-navy/10 transition-colors"
                            >
                              <img
                                src={prod.imageUrl || '/kizlab-logo.jpg'}
                                alt={prod.name}
                                className="w-9 h-9 rounded-lg object-contain bg-white border border-slate-100 p-0.5 shrink-0"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-bold text-navy truncate">{prod.name}</p>
                                {prod.model && (
                                  <p className="text-[10px] font-semibold text-slate-500 truncate">
                                    {prod.model}
                                  </p>
                                )}
                              </div>
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {navAfterCatalogue.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-navy text-white shadow-sm'
                      : 'text-navy/80 hover:text-crimson hover:bg-rose-tint/60'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Right Controls — strictly compact on mobile so hamburger is always visible */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Full-Name Language Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setLangMenuOpen((o) => !o);
                  setAccountMenuOpen(false);
                }}
                className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-2 rounded-xl bg-white hover:bg-surface border border-navy/15 text-navy text-[11px] sm:text-xs font-bold shadow-sm transition-colors"
                aria-haspopup="listbox"
                aria-expanded={langMenuOpen}
                aria-label="Select Language"
              >
                <Globe className="w-3.5 h-3.5 text-crimson shrink-0" />
                <span className="max-w-[56px] sm:max-w-none truncate">{currentLang.full}</span>
                <ChevronDown
                  className={`w-3 h-3 text-slate-500 shrink-0 transition-transform ${
                    langMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {langMenuOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setLangMenuOpen(false)} />
                  <div
                    role="listbox"
                    className="absolute right-0 mt-2 w-40 rounded-2xl bg-white/95 backdrop-blur-xl shadow-glass-lg border border-navy/10 p-1.5 z-50 space-y-0.5 animate-dropdown-in"
                  >
                    {LANGS.map((l) => {
                      const active = language === l.code;
                      return (
                        <button
                          key={l.code}
                          type="button"
                          role="option"
                          aria-selected={active}
                          onClick={() => {
                            setLanguage(l.code);
                            setLangMenuOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                            active
                              ? 'bg-navy text-white'
                              : 'text-navy hover:bg-rose-tint hover:text-crimson'
                          }`}
                        >
                          <span>{l.full}</span>
                          {active && <Check className="w-3.5 h-3.5 text-coral" />}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {/* Quote Cart Button */}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="relative inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl bg-rose-tint hover:bg-crimson hover:text-white border border-coral/50 text-crimson text-xs font-bold transition-colors"
              aria-label={dict.nav.quoteCart}
            >
              <ClipboardList className="w-4 h-4 shrink-0" />
              <span className="hidden xl:inline">{dict.nav.quoteCart}</span>
              {totalCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-crimson text-white text-[10px] font-bold">
                  {totalCount}
                </span>
              )}
            </button>

            {/* Account Icon */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setLangMenuOpen(false);
                  handleAccountClick();
                }}
                className={`inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl border transition-all ${
                  user
                    ? 'bg-navy text-white border-navy shadow-sm'
                    : 'bg-white text-navy border-navy/15 hover:border-crimson hover:text-crimson'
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
                  <div className="fixed inset-0 z-40" onClick={() => setAccountMenuOpen(false)} />
                  <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white/95 backdrop-blur-xl shadow-glass-lg p-2 z-50 border border-navy/10">
                    <div className="px-3 py-2 border-b border-navy/10">
                      <p className="text-xs font-bold text-navy truncate">
                        {user.displayName || 'KIZLAB Account'}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                    </div>
                    <div className="py-1 space-y-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          navigate('/account');
                        }}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-navy hover:bg-surface"
                      >
                        <span className="flex items-center gap-2">
                          <Heart className="w-3.5 h-3.5 text-crimson" />
                          {dict.account.myAccount}
                        </span>
                        {wishlist.length > 0 && (
                          <span className="px-1.5 py-0.5 rounded-full bg-rose-tint text-crimson text-[10px] font-bold">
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
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-crimson hover:bg-rose-tint"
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
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-surface"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        {dict.account.signOut}
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Mobile Hamburger Toggle — always visible inside viewport */}
            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl border border-navy/20 bg-navy text-white shrink-0"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-navy/10 bg-white/98 backdrop-blur-xl px-4 py-4 space-y-1.5 shadow-glass-lg max-h-[82vh] overflow-y-auto animate-dropdown-in">
          <NavLink
            to="/"
            end
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `block px-4 py-2.5 rounded-xl text-sm font-semibold ${
                isActive ? 'bg-navy text-white' : 'text-navy hover:bg-surface'
              }`
            }
          >
            {dict.nav.overview}
          </NavLink>

          {/* Mobile Expandable Catalogue + Categories */}
          <div className="rounded-xl border border-navy/10 overflow-hidden">
            <button
              type="button"
              onClick={() => setMobileCatOpen((o) => !o)}
              className="w-full flex items-center justify-between px-4 py-2.5 text-sm font-semibold text-navy bg-surface"
            >
              <span>{dict.nav.catalogue}</span>
              <ChevronDown
                className={`w-4 h-4 text-crimson transition-transform ${mobileCatOpen ? 'rotate-180' : ''}`}
              />
            </button>
            {mobileCatOpen && (
              <div className="bg-white px-3 py-2 max-h-60 overflow-y-auto space-y-1 border-t border-navy/10">
                <Link
                  to="/catalogue"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-1.5 rounded-lg text-xs font-extrabold text-crimson hover:bg-rose-tint"
                >
                  View All Products →
                </Link>
                {catalogData.categories.map((cat) => (
                  <Link
                    key={cat.slug}
                    to={`/catalogue?cat=${cat.slug}`}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-medium text-navy/80 hover:bg-surface"
                  >
                    <span className="truncate">{cat.name}</span>
                    <span className="text-[10px] text-slate-500 ml-2">{cat.productCount}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {navAfterCatalogue.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block px-4 py-2.5 rounded-xl text-sm font-semibold ${
                  isActive ? 'bg-navy text-white' : 'text-navy hover:bg-surface'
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
              className="block px-4 py-2.5 rounded-xl text-sm font-bold text-crimson bg-rose-tint"
            >
              {dict.nav.adminPanel}
            </NavLink>
          )}

          <div className="pt-3 mt-2 border-t border-navy/10 flex items-center justify-between px-2">
            <a href={CONTACT_INFO.phoneHref} className="inline-flex items-center gap-1.5 text-xs font-bold text-crimson">
              <Phone className="w-3.5 h-3.5" />
              {CONTACT_INFO.phoneDisplay}
            </a>
            <a
              href={CONTACT_INFO.whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="text-xs font-bold text-navy hover:text-crimson"
            >
              WhatsApp
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
