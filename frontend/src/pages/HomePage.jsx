import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import {
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  Globe2,
  Mail,
  MapPin,
  MessageCircle,
  Microscope,
  Phone,
  Search,
  ShieldCheck,
  Sparkles,
  Truck,
  Wrench,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { CONTACT_INFO, DISCIPLINES } from '../lib/disciplines';
import { loadCatalog } from '../lib/catalog';
import { db } from '../lib/firebase';
import ProductCard from '../components/ProductCard';
import ProductDetailModal from '../components/ProductDetailModal';

export default function HomePage() {
  const { dict } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState('');
  const [allProducts, setAllProducts] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [heroSlide, setHeroSlide] = useState(0);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const [quoteForm, setQuoteForm] = useState({
    name: '',
    organization: '',
    email: '',
    phone: '',
    region: 'Uganda',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    loadCatalog().then(({ products }) => {
      if (products.length) {
        setAllProducts(products);
        const picks = products.filter((p) => p.isFeatured && p.imageUrl).slice(0, 8);
        setFeatured(picks.length >= 4 ? picks : products.filter((p) => p.imageUrl).slice(0, 8));
      }
    });
  }, []);

  // Build rich hero showcase slides from real ImageKit catalog items across divisions
  const heroSlides = useMemo(() => {
    if (!allProducts.length) return [];
    const seenDivs = new Set();
    const picks = [];
    for (const p of allProducts) {
      if (!p.imageUrl) continue;
      if (seenDivs.has(p.discipline)) continue;
      seenDivs.add(p.discipline);
      picks.push(p);
      if (picks.length >= 6) break;
    }
    return picks;
  }, [allProducts]);

  // Auto-rotate hero spotlight every 5 seconds
  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const id = setInterval(() => {
      setHeroSlide((s) => (s + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(id);
  }, [heroSlides.length]);

  // Division preview images & live counts
  const divisionMeta = useMemo(() => {
    const map = {};
    for (const p of allProducts) {
      const d = p.discipline || 'lab-infrastructure';
      if (!map[d]) map[d] = { count: 0, image: null };
      map[d].count++;
      if (!map[d].image && p.imageUrl) map[d].image = p.imageUrl;
    }
    return map;
  }, [allProducts]);

  function handleHeroSearch(e) {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/catalogue?q=${encodeURIComponent(q)}` : '/catalogue');
  }

  async function handleContactSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'inquiries'), {
        name: quoteForm.name.trim(),
        organization: quoteForm.organization.trim(),
        email: quoteForm.email.trim(),
        phone: quoteForm.phone.trim(),
        region: quoteForm.region,
        message: quoteForm.message.trim(),
        items: [],
        status: 'new',
        userId: user ? user.uid : null,
        createdAt: serverTimestamp(),
      });
      setSubmitted(true);
      setQuoteForm({ name: '', organization: '', email: '', phone: '', region: 'Uganda', message: '' });
    } finally {
      setSubmitting(false);
    }
  }

  const activeSlide = heroSlides[heroSlide] || null;
  const totalCount = allProducts.length || 1494;

  return (
    <div className="min-h-screen overflow-x-hidden">
      {/* 1. PREMIUM ASYMMETRIC HERO WITH LIVE CLINICAL CAROUSEL */}
      <section className="hero-mesh relative border-b border-medical/10">
        {/* Decorative Ambient Orbs */}
        <div className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-aqua/20 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 -left-24 w-80 h-80 rounded-full bg-medical/10 blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Copy & Search */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-tint text-[11px] sm:text-xs font-bold text-medical">
                <MapPin className="w-3.5 h-3.5 text-medical shrink-0" />
                <span>{dict.hero.badge}</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[3.15rem] font-extrabold text-navy tracking-tight leading-[1.1]">
                {dict.hero.title}
              </h1>

              <p className="text-sm sm:text-base lg:text-lg text-navy/75 leading-relaxed max-w-2xl">
                {dict.hero.subtitle}
              </p>

              {/* Live Quick Search Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="flex flex-col sm:flex-row gap-2 p-2 rounded-2xl glass-card max-w-2xl"
              >
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-medical absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder={dict.hero.searchPlaceholder}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-transparent text-sm text-navy placeholder:text-navy/45 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-navy hover:bg-medical text-white text-sm font-bold transition-colors shrink-0"
                >
                  {dict.hero.searchBtn}
                </button>
              </form>

              {/* Primary CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/catalogue"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-medical hover:bg-navy text-white text-sm font-bold shadow-glass transition-all"
                >
                  {dict.hero.ctaPrimary}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#quotation-hub"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl glass-card hover:bg-tint/70 text-navy text-sm font-bold transition-all"
                >
                  {dict.hero.ctaSecondary}
                </a>
              </div>

              {/* Trust Micro-Badges */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs font-semibold text-navy/70">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-medical" />
                  CE &amp; ISO 13485 Aligned
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-medical" />
                  Uganda Headquarters
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-medical" />
                  Export to DRC &amp; South Sudan
                </span>
              </div>
            </div>

            {/* Right Interactive Glassmorphic Equipment Showcase */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl glass-card p-5 sm:p-6 space-y-4 relative overflow-hidden">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-navy text-tint text-[11px] font-bold uppercase tracking-wider">
                    <Sparkles className="w-3 h-3 text-aqua" />
                    {dict.hero.featuredCardBadge}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setHeroSlide((s) => (s - 1 + Math.max(1, heroSlides.length)) % Math.max(1, heroSlides.length))
                      }
                      aria-label="Previous equipment"
                      className="w-8 h-8 rounded-lg bg-white border border-medical/20 hover:bg-tint flex items-center justify-center text-navy transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeroSlide((s) => (s + 1) % Math.max(1, heroSlides.length))}
                      aria-label="Next equipment"
                      className="w-8 h-8 rounded-lg bg-white border border-medical/20 hover:bg-tint flex items-center justify-center text-navy transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Live Product Visual Stage */}
                <div
                  onClick={() => activeSlide && setSelectedProduct(activeSlide)}
                  className="group relative h-60 sm:h-64 rounded-2xl bg-gradient-to-br from-white via-white to-tint/45 border border-medical/15 p-5 flex items-center justify-center cursor-pointer overflow-hidden"
                >
                  {activeSlide ? (
                    <>
                      <img
                        src={activeSlide.imageUrl}
                        alt={activeSlide.name}
                        className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-500"
                      />
                      <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-lg bg-navy/90 text-white text-[10px] font-bold backdrop-blur-md">
                        {activeSlide.category}
                      </span>
                    </>
                  ) : (
                    <img
                      src="/kizlab-logo.jpg"
                      alt="KIZLAB"
                      className="max-h-36 object-contain"
                    />
                  )}
                </div>

                {/* Active Product Caption */}
                {activeSlide ? (
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-medical uppercase truncate">
                        {activeSlide.model || activeSlide.disciplineLabel}
                      </p>
                      <h2 className="text-sm font-extrabold text-navy truncate">{activeSlide.name}</h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedProduct(activeSlide)}
                      className="px-3.5 py-2 rounded-xl bg-tint hover:bg-aqua/40 text-navy text-xs font-bold shrink-0 transition-colors"
                    >
                      {dict.featured.viewSpecs}
                    </button>
                  </div>
                ) : (
                  <div>
                    <h2 className="text-base font-extrabold text-navy">{dict.hero.featuredCardTitle}</h2>
                    <p className="text-xs text-navy/70 mt-1">{dict.hero.featuredCardDesc}</p>
                  </div>
                )}

                {/* Slide Indicator Dots */}
                {heroSlides.length > 1 && (
                  <div className="flex items-center justify-center gap-1.5 pt-1">
                    {heroSlides.map((sl, idx) => (
                      <button
                        key={sl.docId}
                        type="button"
                        aria-label={`Slide ${idx + 1}`}
                        onClick={() => setHeroSlide(idx)}
                        className={`h-1.5 rounded-full transition-all ${
                          idx === heroSlide ? 'w-6 bg-medical' : 'w-2 bg-medical/25 hover:bg-medical/50'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4-METRIC GLASS RIBBON */}
          <div className="mt-10 lg:mt-14 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              { val: `${totalCount.toLocaleString()}+`, label: dict.metrics.instruments, dark: false },
              { val: '3', label: dict.metrics.markets, dark: false },
              { val: '8', label: dict.metrics.disciplines, dark: false },
              { val: dict.metrics.supportVal, label: dict.metrics.support, dark: true },
            ].map((m) => (
              <div
                key={m.label}
                className={`rounded-2xl p-4 sm:p-5 ${
                  m.dark ? 'bg-navy text-white shadow-glass' : 'glass-card text-navy'
                }`}
              >
                <div className={`text-2xl sm:text-3xl font-extrabold ${m.dark ? 'text-aqua' : 'text-navy'}`}>
                  {m.val}
                </div>
                <div className={`text-xs font-semibold mt-1 ${m.dark ? 'text-white/80' : 'text-medical'}`}>
                  {m.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. UGANDA HEADQUARTERS (ONLY BRANCH) & CROSS-BORDER SUPPLY */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10">
            <p className="text-xs font-extrabold uppercase tracking-widest text-medical">
              {dict.regions.eyebrow}
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-navy">
              {dict.regions.title}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-navy/70 leading-relaxed">
              {dict.regions.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Primary Uganda HQ Card (Sole Branch) */}
            <div className="lg:col-span-5 rounded-3xl bg-navy text-white p-7 sm:p-8 flex flex-col justify-between shadow-glass-lg relative overflow-hidden">
              <div className="pointer-events-none absolute -bottom-16 -right-16 w-52 h-52 rounded-full bg-aqua/15 blur-2xl" />
              <div className="space-y-4 relative">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-aqua/20 text-aqua text-xs font-bold border border-aqua/40">
                  <Building2 className="w-3.5 h-3.5" />
                  {dict.regions.ugandaRole}
                </span>
                <h3 className="text-2xl sm:text-3xl font-extrabold">{dict.regions.ugandaTitle}</h3>
                <p className="text-sm text-white/80 leading-relaxed">{dict.regions.ugandaDesc}</p>
                <ul className="space-y-2 pt-2 text-xs text-tint/95">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-aqua shrink-0" />
                    Sole KIZLAB operating branch &amp; biomedical workshop
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-aqua shrink-0" />
                    Nationwide hospital &amp; laboratory delivery across Uganda
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-aqua shrink-0" />
                    Central dispatch hub for regional export orders
                  </li>
                </ul>
              </div>
              <Link
                to="/regions"
                className="relative mt-6 inline-flex items-center gap-2 text-xs font-extrabold text-aqua hover:text-white transition-colors"
              >
                {dict.nav.regions} <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Cross-Border Supply Destinations (DRC & South Sudan — Supplied from Uganda) */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {[
                {
                  title: dict.regions.drcTitle,
                  role: dict.regions.drcRole,
                  desc: dict.regions.drcDesc,
                  route: 'Dispatched from Uganda → Goma · Bukavu · Kinshasa',
                },
                {
                  title: dict.regions.ssTitle,
                  role: dict.regions.ssRole,
                  desc: dict.regions.ssDesc,
                  route: 'Dispatched from Uganda → Juba · Regional States',
                },
              ].map((dest) => (
                <div
                  key={dest.title}
                  className="rounded-3xl glass-tint p-6 sm:p-7 flex flex-col justify-between hover:shadow-glass-lg transition-shadow"
                >
                  <div>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-medical text-[11px] font-bold border border-aqua/50">
                      <Truck className="w-3.5 h-3.5" />
                      {dest.role}
                    </span>
                    <h3 className="mt-4 text-xl font-extrabold text-navy">{dest.title}</h3>
                    <p className="mt-2.5 text-sm text-navy/75 leading-relaxed">{dest.desc}</p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-medical/15">
                    <p className="text-[11px] font-bold text-medical">{dest.route}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. 8 CLINICAL DIVISIONS WITH REAL PRODUCT PREVIEWS */}
      <section className="py-16 bg-gradient-to-b from-tint/35 via-white to-white border-y border-medical/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-extrabold uppercase tracking-widest text-medical">
                {dict.disciplines.eyebrow}
              </p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-navy">
                {dict.disciplines.title}
              </h2>
              <p className="mt-2 text-sm text-navy/70">{dict.disciplines.subtitle}</p>
            </div>
            <Link
              to="/catalogue"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy hover:bg-medical text-white text-xs font-bold shrink-0 transition-colors"
            >
              {dict.disciplines.viewAll}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {DISCIPLINES.map((d, idx) => {
              const meta = divisionMeta[d.id] || { count: 0, image: null };
              return (
                <Link
                  key={d.id}
                  to={`/catalogue?discipline=${d.id}`}
                  className="group rounded-2xl glass-card overflow-hidden hover:border-medical/40 hover:shadow-glass-lg hover:-translate-y-0.5 transition-all flex flex-col"
                >
                  {/* Visual Preview Header */}
                  <div className={`relative h-36 bg-gradient-to-br ${d.accent} p-4 flex items-center justify-center border-b border-medical/10`}>
                    {meta.image ? (
                      <img
                        src={meta.image}
                        alt={d.name}
                        loading="lazy"
                        className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : idx % 2 === 0 ? (
                      <Microscope className="w-10 h-10 text-medical/60" />
                    ) : (
                      <FlaskConical className="w-10 h-10 text-medical/60" />
                    )}
                    {meta.count > 0 && (
                      <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-white/95 text-navy text-[11px] font-extrabold border border-medical/15 shadow-sm">
                        {meta.count}
                      </span>
                    )}
                  </div>

                  {/* Card Text */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-sm sm:text-base font-extrabold text-navy group-hover:text-medical transition-colors">
                        {d.name}
                      </h3>
                      <p className="mt-1.5 text-xs text-navy/70 leading-relaxed line-clamp-2">
                        {d.shortDesc}
                      </p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-medical">
                      {dict.disciplines.exploreDivision}
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. FEATURED EQUIPMENT SHOWCASE */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-medical">
                {dict.featured.eyebrow}
              </p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-navy">
                {dict.featured.title}
              </h2>
              <p className="mt-2 text-sm text-navy/70">{dict.featured.subtitle}</p>
            </div>
            <Link
              to="/catalogue"
              className="text-sm font-bold text-medical hover:text-navy inline-flex items-center gap-1.5"
            >
              {dict.disciplines.viewAll} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {featured.map((p) => (
              <ProductCard key={p.docId} product={p} onSelect={setSelectedProduct} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. COMPLETE LIFECYCLE SUPPORT (WHY CHOOSE KIZLAB) */}
      <section className="py-16 bg-navy text-white relative overflow-hidden">
        <div className="pointer-events-none absolute top-0 right-0 w-96 h-96 rounded-full bg-aqua/10 blur-3xl" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12">
            <p className="text-xs font-extrabold uppercase tracking-widest text-aqua">
              {dict.lifecycle.eyebrow}
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-white">
              {dict.lifecycle.title}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-white/75">{dict.lifecycle.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {dict.lifecycle.steps.map((step) => (
              <div
                key={step.num}
                className="rounded-3xl bg-white/10 backdrop-blur-md border border-aqua/25 p-6 space-y-3 hover:bg-white/15 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-extrabold text-aqua">{step.num}</span>
                  <Wrench className="w-5 h-5 text-aqua/80" />
                </div>
                <h3 className="text-base font-bold text-white">{step.title}</h3>
                <p className="text-xs text-white/75 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. INSTITUTIONAL TRUST & SECTORS */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-extrabold uppercase tracking-widest text-medical">
              {dict.institutions.eyebrow}
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-navy">
              {dict.institutions.title}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {dict.institutions.sectors.map((sec, i) => (
              <div key={i} className="rounded-2xl glass-card p-6 space-y-3 hover:shadow-glass-lg transition-shadow">
                <div className="w-11 h-11 rounded-xl bg-tint text-medical flex items-center justify-center">
                  {i % 2 === 0 ? <Building2 className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
                </div>
                <h3 className="text-base font-extrabold text-navy">{sec.title}</h3>
                <p className="text-xs text-navy/75 leading-relaxed">{sec.desc}</p>
              </div>
            ))}
          </div>

          {/* Compliance Ribbon */}
          <div className="mt-10 rounded-2xl glass-tint px-6 py-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs font-bold text-navy">
            {[
              'ISO 13485 Aligned Supply',
              'CE Marked Clinical Systems',
              'Uganda HQ Technical Commissioning',
              'OEM Warranty & Genuine Spares',
            ].map((b) => (
              <span key={b} className="inline-flex items-center gap-2">
                <Award className="w-4 h-4 text-medical" />
                {b}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 7. DIRECT QUOTATION & CONTACT HUB */}
      <section id="quotation-hub" className="py-16 bg-gradient-to-b from-tint/45 to-white border-t border-medical/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Contact Channels */}
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs font-extrabold uppercase tracking-widest text-medical">
                {dict.contact.eyebrow}
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-navy">{dict.contact.title}</h2>
              <p className="text-sm text-navy/75 leading-relaxed">{dict.contact.subtitle}</p>

              <div className="space-y-3 pt-2">
                <a
                  href={CONTACT_INFO.phoneHref}
                  className="flex items-center gap-4 p-4 rounded-2xl glass-card hover:border-medical transition-colors"
                >
                  <div className="w-11 h-11 rounded-xl bg-navy text-aqua flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold uppercase text-medical">{dict.contact.phoneLabel}</div>
                    <div className="text-base font-extrabold text-navy">{CONTACT_INFO.phoneDisplay}</div>
                  </div>
                </a>

                <a
                  href={CONTACT_INFO.whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-4 p-4 rounded-2xl glass-card hover:border-emerald-500 transition-colors"
                >
                  <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                    <MessageCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold uppercase text-emerald-700">{dict.contact.whatsappLabel}</div>
                    <div className="text-base font-extrabold text-navy">{CONTACT_INFO.whatsappDisplay}</div>
                  </div>
                </a>

                <a
                  href={CONTACT_INFO.emailHref}
                  className="flex items-center gap-4 p-4 rounded-2xl glass-card hover:border-medical transition-colors"
                >
                  <div className="w-11 h-11 rounded-xl bg-medical text-white flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold uppercase text-medical">{dict.contact.emailLabel}</div>
                    <div className="text-base font-extrabold text-navy truncate">{CONTACT_INFO.email}</div>
                  </div>
                </a>

                <div className="flex items-center gap-4 p-4 rounded-2xl glass-tint">
                  <div className="w-11 h-11 rounded-xl bg-white text-medical flex items-center justify-center shrink-0 border border-aqua/40">
                    <Globe2 className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold uppercase text-medical">{dict.contact.coverageLabel}</div>
                    <div className="text-xs font-bold text-navy">
                      HQ: Uganda · Cross-Border Supply to DRC &amp; South Sudan
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Embedded Quotation Form */}
            <div className="lg:col-span-7">
              <div className="rounded-3xl glass-card p-6 sm:p-8">
                {submitted ? (
                  <div className="py-10 text-center space-y-3">
                    <CheckCircle2 className="w-14 h-14 text-medical mx-auto" />
                    <h3 className="text-xl font-extrabold text-navy">{dict.contact.successTitle}</h3>
                    <p className="text-sm text-navy/75 max-w-md mx-auto">{dict.contact.successDesc}</p>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="mt-4 px-5 py-2.5 rounded-xl bg-navy text-white text-xs font-bold"
                    >
                      Send Another Inquiry
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="space-y-4">
                    <h3 className="text-lg font-extrabold text-navy">{dict.contact.formTitle}</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <input
                        type="text"
                        required
                        placeholder={dict.contact.name}
                        value={quoteForm.name}
                        onChange={(e) => setQuoteForm({ ...quoteForm, name: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-medical/25 bg-white text-sm text-navy focus:outline-none focus:ring-2 focus:ring-aqua"
                      />
                      <input
                        type="text"
                        placeholder={dict.contact.organization}
                        value={quoteForm.organization}
                        onChange={(e) => setQuoteForm({ ...quoteForm, organization: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-medical/25 bg-white text-sm text-navy focus:outline-none focus:ring-2 focus:ring-aqua"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <input
                        type="email"
                        required
                        placeholder={dict.contact.email}
                        value={quoteForm.email}
                        onChange={(e) => setQuoteForm({ ...quoteForm, email: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-medical/25 bg-white text-sm text-navy focus:outline-none focus:ring-2 focus:ring-aqua"
                      />
                      <input
                        type="tel"
                        required
                        placeholder={dict.contact.phone}
                        value={quoteForm.phone}
                        onChange={(e) => setQuoteForm({ ...quoteForm, phone: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-medical/25 bg-white text-sm text-navy focus:outline-none focus:ring-2 focus:ring-aqua"
                      />
                    </div>
                    <select
                      value={quoteForm.region}
                      onChange={(e) => setQuoteForm({ ...quoteForm, region: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-medical/25 bg-white text-sm text-navy focus:outline-none focus:ring-2 focus:ring-aqua"
                    >
                      <option value="Uganda">Uganda (Main Branch &amp; Nationwide Delivery)</option>
                      <option value="Democratic Republic of the Congo (DRC)">
                        Democratic Republic of the Congo (Cross-Border Supply from Uganda)
                      </option>
                      <option value="South Sudan">
                        South Sudan (Cross-Border Supply from Uganda)
                      </option>
                    </select>
                    <textarea
                      rows={4}
                      required
                      placeholder={dict.contact.message}
                      value={quoteForm.message}
                      onChange={(e) => setQuoteForm({ ...quoteForm, message: e.target.value })}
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
          </div>
        </div>
      </section>

      <ProductDetailModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </div>
  );
}
