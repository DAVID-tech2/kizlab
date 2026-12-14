import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Mail,
  MessageCircle,
  Phone,
  Quote,
  Search,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { CONTACT_INFO, DISCIPLINES } from '../lib/disciplines';
import { loadCatalog } from '../lib/catalog';
import { db } from '../lib/firebase';
import { BLOG_POSTS } from '../data/blogs';
import ProductCard from '../components/ProductCard';
import ProductDetailModal from '../components/ProductDetailModal';
import { CountryFlag } from '../components/CountryFlag';

const HERO_SLIDES = [
  {
    image: '/hero/hero-ug-1.jpg',
    caption: 'Biosafety & Automated Clinical Diagnostics',
  },
  {
    image: '/hero/hero-ug-2.jpg',
    caption: 'Molecular PCR Calibration & Field Engineering',
  },
  {
    image: '/hero/hero-3.jpg',
    caption: 'Hospital Central Sterilization & Autoclave Systems',
  },
  {
    image: '/hero/hero-4.jpg',
    caption: 'Hematology, Microscopy & Clinical Pathology',
  },
  {
    image: '/hero/hero-5.jpg',
    caption: 'Ultra-Low Cold Chain & Analytical Chemistry',
  },
];

const TRUSTED_INSTITUTIONS = [
  { name: 'Jinja Regional Referral Hospital', sub: 'Jinja, Uganda', logo: 'shield-cross', color: '#BE123C' },
  { name: 'Makerere Clinical Research Lab', sub: 'Kampala, Uganda', logo: 'dna-helix', color: '#0F172A' },
  { name: 'Nsambya Diagnostic Centre', sub: 'Kampala, Uganda', logo: 'pulse-heart', color: '#BE123C' },
  { name: 'Mbarara Medical Laboratories', sub: 'Mbarara, Uganda', logo: 'lab-flask', color: '#0F172A' },
  { name: 'Goma Central Surgical Clinic', sub: 'Goma, DRC', logo: 'medical-star', color: '#BE123C' },
  { name: 'Juba Maternal & Child Hospital', sub: 'Juba, South Sudan', logo: 'shield-cross', color: '#0F172A' },
  { name: 'Entebbe Public Health Institute', sub: 'Entebbe, Uganda', logo: 'microscope', color: '#BE123C' },
  { name: 'Jinja Specialist Medical Centre', sub: 'Jinja, Uganda', logo: 'pulse-heart', color: '#0F172A' },
  { name: 'Bukavu Reference Laboratory', sub: 'Bukavu, DRC', logo: 'lab-flask', color: '#BE123C' },
  { name: 'Lira Biomedical Diagnostics', sub: 'Lira, Uganda', logo: 'dna-helix', color: '#0F172A' },
];

function PartnerLogo({ logo, color }) {
  return (
    <div
      className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 bg-surface border border-navy/10 shadow-sm"
      aria-hidden="true"
    >
      {logo === 'shield-cross' && (
        <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none">
          <path d="M18 3L6 8V17C6 24.5 11.1 30.8 18 33C24.9 30.8 30 24.5 30 17V8L18 3Z" fill={color} fillOpacity="0.12" stroke={color} strokeWidth="2" />
          <path d="M18 11V23M12 17H24" stroke={color} strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      )}
      {logo === 'dna-helix' && (
        <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none">
          <path d="M11 6C11 13 25 13 25 18C25 23 11 23 11 30" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M25 6C25 13 11 13 11 18C11 23 25 23 25 30" stroke="#BE123C" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M13 10H23M13 26H23" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      )}
      {logo === 'pulse-heart' && (
        <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none">
          <circle cx="18" cy="18" r="14" fill={color} fillOpacity="0.1" stroke={color} strokeWidth="1.8" />
          <path d="M7 18H13L15.5 11.5L19.5 24.5L22 18H29" stroke={color} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {logo === 'lab-flask' && (
        <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none">
          <path d="M14 6H22M15 6V14L8.5 26.5C7.8 27.8 8.7 29.5 10.2 29.5H25.8C27.3 29.5 28.2 27.8 27.5 26.5L21 14V6" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M11.5 22.5H24.5L26.8 27.2C27 27.7 26.7 28.5 26 28.5H10C9.3 28.5 9 27.7 9.2 27.2L11.5 22.5Z" fill={color} fillOpacity="0.22" />
        </svg>
      )}
      {logo === 'medical-star' && (
        <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none">
          <circle cx="18" cy="18" r="14" stroke={color} strokeWidth="1.8" fill={color} fillOpacity="0.08" />
          <path d="M18 8V28M9.3 13L26.7 23M26.7 13L9.3 23" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      )}
      {logo === 'microscope' && (
        <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none">
          <path d="M15 7L20 12L15 17L10 12L15 7Z" fill={color} fillOpacity="0.18" stroke={color} strokeWidth="1.8" />
          <path d="M18 14C23 14 26 17.5 26 22.5C26 26 23 28.5 18 28.5H9" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M11 23H20" stroke="#BE123C" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
}

const TESTIMONIALS = [
  {
    quote:
      'KIZLAB delivered and commissioned our Class II biosafety cabinets and automated hematology suite on schedule. Their biomedical technicians trained our entire laboratory team in Kampala thoroughly.',
    author: 'Dr. Moses Kato',
    role: 'Medical Director, Central Clinical Diagnostics',
    country: 'Uganda',
    flag: 'UG',
  },
  {
    quote:
      'Coordinating cross-border medical equipment delivery into Goma used to take months. KIZLAB handled factory sourcing, export documentation from Uganda, and cold-chain packaging seamlessly.',
    author: 'Dr. Claire Mumbere',
    role: 'Head of Pathology, Horizon Reference Lab',
    country: 'DRC',
    flag: 'CD',
  },
  {
    quote:
      'Our hospital CSSD autoclaves and -86°C blood bank freezer arrived fully tested and voltage-protected for Juba’s power grid. KIZLAB’s ongoing spare-parts support has kept our uptime at 100%.',
    author: 'Eng. Peter Deng',
    role: 'Hospital Operations Lead, Nile Care Medical Center',
    country: 'South Sudan',
    flag: 'SS',
  },
];

export default function HomePage() {
  const { dict } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState('');
  const [allProducts, setAllProducts] = useState([]);
  const [heroIndex, setHeroIndex] = useState(0);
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
      if (products.length) setAllProducts(products);
    });
  }, []);

  // Auto-advance the 5 hero slides every 3 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  // Pick 8 featured products strictly from 8 DIFFERENT categories
  const featured = useMemo(() => {
    if (!allProducts.length) return [];
    const preferredCats = [
      'Autoclaves & Sterilizers',
      'Centrifuges',
      'Microscopes',
      'Spectrophotometer and Colorimeter',
      'PCR Analyzer and Pretreatment',
      'Cold Storage Products',
      'Laboratory Ventilation',
      'Clinical Analyzers and Reagents',
    ];
    const picked = [];
    const usedCats = new Set();

    for (const catName of preferredCats) {
      const found = allProducts.find(
        (p) => p.category === catName && p.imageUrl && !usedCats.has(p.category)
      );
      if (found) {
        picked.push(found);
        usedCats.add(found.category);
      }
    }
    if (picked.length < 8) {
      for (const p of allProducts) {
        if (picked.length >= 8) break;
        if (p.imageUrl && !usedCats.has(p.category)) {
          picked.push(p);
          usedCats.add(p.category);
        }
      }
    }
    return picked;
  }, [allProducts]);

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

  return (
    <div className="min-h-screen bg-surface overflow-x-hidden">
      {/* 1. 5-IMAGE AUTO-SLIDING EDITORIAL HERO (3-SECOND INTERVAL) */}
      <section className="relative bg-navy text-white overflow-hidden">
        {/* Desktop Full-Bleed Background Crossfade */}
        <div className="hidden lg:block absolute inset-0">
          {HERO_SLIDES.map((slide, idx) => (
            <img
              key={slide.image}
              src={slide.image}
              alt={slide.caption}
              className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-1000 ${
                idx === heroIndex ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ))}
          <div className="absolute inset-0 bg-gradient-to-r from-navy/92 via-navy/75 to-navy/35" />
        </div>

        {/* Mobile Full-Frame 16:9 Clinical Photo Slider (Never Cut Off!) */}
        <div className="lg:hidden relative w-full aspect-[16/9] bg-navy overflow-hidden">
          {HERO_SLIDES.map((slide, idx) => (
            <img
              key={slide.image}
              src={slide.image}
              alt={slide.caption}
              className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-700 ${
                idx === heroIndex ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ))}
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-navy to-transparent" />
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-navy/85 backdrop-blur-sm text-white text-[11px] font-semibold truncate">
              {HERO_SLIDES[heroIndex].caption}
            </span>
            <div className="flex items-center gap-1 shrink-0">
              {HERO_SLIDES.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Slide ${idx + 1}`}
                  onClick={() => setHeroIndex(idx)}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === heroIndex ? 'w-5 bg-crimson' : 'w-1.5 bg-white/60'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 pb-16 sm:py-12 lg:py-28">
          <div className="max-w-2xl space-y-6">
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.1] text-white">
              {dict.hero.title}
            </h1>

            <p className="text-sm sm:text-base lg:text-lg text-slate-200 leading-relaxed">
              {dict.hero.subtitle}
            </p>

            {/* Glassmorphic Live Search Bar */}
            <form
              onSubmit={handleHeroSearch}
              className="flex flex-col sm:flex-row gap-2 p-2 rounded-2xl bg-white/95 backdrop-blur-md shadow-glass-lg border border-white/40 max-w-xl"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={dict.hero.searchPlaceholder}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-transparent text-sm text-navy placeholder:text-slate-400 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-crimson hover:bg-crimson-dark text-white text-sm font-bold transition-colors shrink-0"
              >
                {dict.hero.searchBtn}
              </button>
            </form>

            {/* Primary CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/catalogue"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-crimson hover:bg-crimson-dark text-white text-sm font-bold shadow-glass transition-colors"
              >
                Explore 2,000+ Products
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#quotation-hub"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md text-white border border-white/25 text-sm font-bold transition-colors"
              >
                {dict.hero.ctaSecondary}
              </a>
            </div>
          </div>

          {/* Slide Controls & Caption Bar */}
          <div className="mt-10 sm:mt-14 flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-white/15">
            <div className="text-xs sm:text-sm font-semibold text-slate-200">
              {HERO_SLIDES[heroIndex].caption}
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                {HERO_SLIDES.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Slide ${idx + 1}`}
                    onClick={() => setHeroIndex(idx)}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === heroIndex ? 'w-7 bg-crimson' : 'w-2 bg-white/40 hover:bg-white/70'
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setHeroIndex((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
                  aria-label="Previous slide"
                  className="w-8 h-8 rounded-full bg-white/15 hover:bg-crimson text-white flex items-center justify-center transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setHeroIndex((i) => (i + 1) % HERO_SLIDES.length)}
                  aria-label="Next slide"
                  className="w-8 h-8 rounded-full bg-white/15 hover:bg-crimson text-white flex items-center justify-center transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. EXECUTIVE CLINICAL METRICS (4 FIGURES — NO COUNTRY COUNT) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {[
            { val: '2,000+', label: 'Certified Medical & Lab Products', accent: false },
            { val: '50+', label: 'Specialized Equipment Categories', accent: false },
            { val: '100%', label: 'CE & ISO 13485 Aligned Supply', accent: false },
            { val: '24/7', label: 'Biomedical Technical Support', accent: true },
          ].map((m) => (
            <div
              key={m.label}
              className={`rounded-2xl p-5 sm:p-6 shadow-glass border ${
                m.accent
                  ? 'bg-navy text-white border-navy'
                  : 'bg-white text-navy border-navy/10'
              }`}
            >
              <div className={`text-2xl sm:text-3xl font-extrabold ${m.accent ? 'text-coral' : 'text-navy'}`}>
                {m.val}
              </div>
              <div className={`text-xs font-semibold mt-1.5 ${m.accent ? 'text-slate-300' : 'text-slate-600'}`}>
                {m.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. CONTINUOUS MOVING "TRUSTED BY" INSTITUTIONS MARQUEE */}
      <section className="py-12 border-b border-navy/10 bg-white mt-12 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6 text-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-slate-500">
            Trusted By Hospitals, Laboratories &amp; Health Institutions
          </p>
        </div>
        <div className="relative overflow-hidden">
          <div className="animate-marquee gap-5 px-3">
            {[...TRUSTED_INSTITUTIONS, ...TRUSTED_INSTITUTIONS].map((inst, i) => (
              <div
                key={`${inst.name}-${i}`}
                className="flex items-center gap-3.5 px-5 py-3.5 rounded-2xl bg-white border border-navy/10 whitespace-nowrap shadow-glass"
              >
                <PartnerLogo logo={inst.logo} color={inst.color} />
                <div className="leading-tight">
                  <div className="text-sm font-extrabold text-navy tracking-tight">{inst.name}</div>
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    {inst.sub}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. FEATURED EQUIPMENT — STRICTLY FROM 8 DIFFERENT CATEGORIES */}
      <section className="py-16 bg-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-crimson">
                {dict.featured.eyebrow}
              </p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-navy">
                {dict.featured.title}
              </h2>
              <p className="mt-2 text-sm text-slate-600">{dict.featured.subtitle}</p>
            </div>
            <Link
              to="/catalogue"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-crimson hover:text-crimson-dark"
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

      {/* 5. GLOBAL ALLIANCE & CLINICAL CAPACITY (ADAPTED FOR KIZLAB, FOUNDED 2026 IN UGANDA) */}
      <section className="py-16 bg-white border-y border-navy/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Slate Navy Card — Netumed Türkiye Alliance */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl bg-navy text-white overflow-hidden shadow-glass-lg border border-navy/20">
                <div className="h-44 overflow-hidden relative">
                  <img
                    src="/editorial/hospital-tech.jpg"
                    alt="Netumed Türkiye Direct Supply Alliance"
                    className="w-full h-full object-cover opacity-75"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/50 to-transparent" />
                </div>
                <div className="p-7 -mt-6 relative space-y-4">
                  <div className="flex items-center gap-2.5">
                    <CountryFlag code="TR" className="w-7 h-5 rounded shadow-sm border border-white/20" />
                    <span className="px-3 py-1 rounded-full bg-crimson text-white text-[11px] font-bold uppercase tracking-wider">
                      Direct Supply Partner · Türkiye
                    </span>
                  </div>
                  <h3 className="text-2xl font-extrabold leading-snug">
                    Netumed Türkiye Alliance
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Connecting Uganda directly with advanced European and Turkish medical manufacturing centers in Türkiye.
                  </p>
                  <div className="flex flex-wrap gap-2.5 pt-2">
                    <a
                      href="tel:+905333767543"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-crimson text-white text-xs font-bold border border-white/15 transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      Türkiye Desk: +90 533 376 75 43
                    </a>
                    <a
                      href="https://www.netumed.com"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-navy hover:bg-rose-tint hover:text-crimson text-xs font-bold transition-colors"
                    >
                      www.netumed.com ↗
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Editorial Copy */}
            <div className="lg:col-span-7 space-y-5">
              <h2 className="text-2xl sm:text-4xl font-extrabold text-navy leading-tight">
                Global Alliance &amp; <span className="text-crimson">Clinical Capacity</span>
              </h2>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                Founded in 2026 in Uganda, <strong>KIZLAB</strong> integrates continuous clinical capacity building and direct international manufacturing partnerships into every hospital and laboratory project. Through our direct strategic supply alliance with <strong>Netumed (Türkiye)</strong>, we maintain a direct technology and procurement highway between Türkiye and East &amp; Central Africa.
              </p>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                Through this direct partnership, healthcare institutions in Uganda—along with cross-border institutional buyers in the Democratic Republic of the Congo and South Sudan—access European CE and ISO 13485 certified medical systems sourced from Türkiye and Europe, backed by rapid factory air-freight logistics, genuine OEM spare parts pipelines, and tier-3 technical escalation.
              </p>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                Our shared mission is local empowerment: investing in Ugandan and regional biomedical teams so clinicians and technologists can install, calibrate, and maintain life-saving equipment with maximum uptime.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5B. MESSAGE FROM THE CEO — MR. KIZZA ISMA KINYIRI */}
      <section className="py-16 bg-surface border-b border-navy/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-white border border-navy/10 shadow-glass overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
            {/* CEO Portrait */}
            <div className="lg:col-span-5 relative h-[380px] sm:h-[440px] lg:h-full min-h-[380px] bg-navy">
              <img
                src="/ceo-kizza-isma.jpg"
                alt="Mr. Kizza Isma Kinyiri — Chief Executive Officer, KIZLAB"
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy/95 via-navy/60 to-transparent p-6 text-white">
                <p className="text-xs font-extrabold uppercase tracking-widest text-coral">
                  Founder &amp; Chief Executive Officer
                </p>
                <h3 className="text-xl font-extrabold mt-0.5">Mr. Kizza Isma Kinyiri</h3>
              </div>
            </div>

            {/* Executive Message */}
            <div className="lg:col-span-7 p-7 sm:p-10 lg:p-12 space-y-5">
              <p className="text-xs font-extrabold uppercase tracking-widest text-crimson">
                Leadership &amp; Vision
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-navy leading-tight">
                A Message from Our Chief Executive Officer
              </h2>
              <div className="space-y-4 text-sm sm:text-base text-slate-700 leading-relaxed">
                <p>
                  “When we founded <strong>KIZLAB</strong> in 2026 right here on Gabula Road in Jinja City, Uganda, our goal was clear: every hospital, clinic, diagnostic laboratory, and university in our region deserves dependable access to certified biomedical equipment, quality laboratory chemicals, and responsive technical engineering.”
                </p>
                <p>
                  “Healthcare teams should never have to choose between international quality and local reliability. By partnering directly with leading ISO 13485 and CE-certified manufacturers and investing in hands-on installation, calibration, and spare-parts support from our Uganda headquarters, we ensure that every system we supply across Uganda—and deliver to our institutional partners in the Democratic Republic of the Congo and South Sudan—performs with lasting precision.”
                </p>
                <p>
                  “Thank you for trusting KIZLAB as your partner in strengthening clinical care and scientific excellence.”
                </p>
              </div>
              <div className="pt-4 border-t border-navy/10 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-base font-extrabold text-navy">Mr. Kizza Isma Kinyiri</p>
                  <p className="text-xs font-semibold text-crimson">
                    Chief Executive Officer, KIZLAB · Jinja City, Uganda
                  </p>
                </div>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-navy hover:bg-crimson text-white text-xs font-bold transition-colors"
                >
                  Connect with Our Team <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. 8 CLINICAL EQUIPMENT DIVISIONS (REAL PRODUCT PHOTOGRAPHY) */}
      <section className="py-16 bg-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-extrabold uppercase tracking-widest text-crimson">
                {dict.disciplines.eyebrow}
              </p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-navy">
                {dict.disciplines.title}
              </h2>
              <p className="mt-2 text-sm text-slate-600">{dict.disciplines.subtitle}</p>
            </div>
            <Link
              to="/catalogue"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy hover:bg-crimson text-white text-xs font-bold shrink-0 transition-colors"
            >
              {dict.disciplines.viewAll}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {DISCIPLINES.map((d) => {
              const meta = divisionMeta[d.id] || { count: 0, image: null };
              return (
                <Link
                  key={d.id}
                  to={`/catalogue?discipline=${d.id}`}
                  className="group rounded-2xl bg-white border border-navy/10 shadow-glass overflow-hidden hover:border-crimson/40 hover:shadow-glass-lg hover:-translate-y-0.5 transition-all flex flex-col"
                >
                  <div className="relative h-48 sm:h-52 bg-white p-2 flex items-center justify-center border-b border-navy/5">
                    <img
                      src={meta.image || '/kizlab-logo.jpg'}
                      alt={d.name}
                      loading="lazy"
                      className="w-[92%] h-[92%] object-contain group-hover:scale-105 transition-transform duration-300"
                    />
                    {meta.count > 0 && (
                      <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-white text-navy text-[11px] font-extrabold border border-navy/10 shadow-sm">
                        {meta.count}
                      </span>
                    )}
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-sm sm:text-base font-extrabold text-navy group-hover:text-crimson transition-colors">
                        {d.name}
                      </h3>
                      <p className="mt-1.5 text-xs text-slate-600 leading-relaxed line-clamp-2">
                        {d.shortDesc}
                      </p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-crimson">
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

      {/* 7. UGANDA HQ (SOLE BRANCH) & CROSS-BORDER SUPPLY WITH COUNTRY FLAGS */}
      <section className="py-16 bg-white border-y border-navy/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10">
            <p className="text-xs font-extrabold uppercase tracking-widest text-crimson">
              {dict.regions.eyebrow}
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-navy">
              {dict.regions.title}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              {dict.regions.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Sole Branch: Uganda */}
            <div className="lg:col-span-5 rounded-3xl bg-navy text-white p-7 sm:p-8 flex flex-col justify-between shadow-glass-lg">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <CountryFlag code="UG" className="w-9 h-6 rounded shadow-sm border border-white/20" />
                  <span className="px-3 py-1 rounded-full bg-crimson text-white text-[11px] font-bold">
                    {dict.regions.ugandaRole}
                  </span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold">{dict.regions.ugandaTitle}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">{dict.regions.ugandaDesc}</p>
                <ul className="space-y-2.5 pt-2 text-sm text-slate-200">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-coral shrink-0" />
                    Headquarters &amp; biomedical technical workshop on Gabula Road, Jinja City
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-coral shrink-0" />
                    Nationwide hospital &amp; laboratory delivery across Uganda
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-coral shrink-0" />
                    Central dispatch hub for regional cross-border supply orders
                  </li>
                </ul>
              </div>
              <Link
                to="/regions"
                className="mt-6 inline-flex items-center gap-2 text-xs font-extrabold text-coral hover:text-white transition-colors"
              >
                {dict.nav.regions} <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Cross-Border Supply Destinations + Türkiye Direct Sourcing Partner */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {[
                {
                  flag: 'CD',
                  title: dict.regions.drcTitle,
                  role: dict.regions.drcRole,
                  desc: dict.regions.drcDesc,
                  route: 'Supplied from Uganda → Goma · Bukavu · Kinshasa',
                },
                {
                  flag: 'SS',
                  title: dict.regions.ssTitle,
                  role: dict.regions.ssRole,
                  desc: dict.regions.ssDesc,
                  route: 'Supplied from Uganda → Juba · Regional Facilities',
                },
                {
                  flag: 'TR',
                  title: 'Türkiye',
                  role: 'Direct Manufacturing & Sourcing Partner',
                  desc: 'Our direct European & Turkish medical equipment sourcing hub in partnership with Netumed—delivering CE & ISO 13485 instruments and OEM spare parts straight to our Uganda headquarters.',
                  route: 'Direct Factory Sourcing → Jinja City, Uganda',
                  wide: true,
                },
              ].map((dest) => (
                <div
                  key={dest.title}
                  className={`rounded-3xl bg-surface border border-navy/10 p-6 sm:p-7 flex flex-col justify-between hover:shadow-glass transition-shadow ${
                    dest.wide ? 'sm:col-span-2' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-3">
                      <CountryFlag code={dest.flag} className="w-8 h-5 rounded shadow-sm border border-navy/10" />
                      <span className="px-2.5 py-1 rounded-full bg-rose-tint text-crimson text-[10px] font-bold border border-coral/40">
                        {dest.role}
                      </span>
                    </div>
                    <h3 className="mt-4 text-xl font-extrabold text-navy">{dest.title}</h3>
                    <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">{dest.desc}</p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-navy/10">
                    <p className="text-[11px] font-bold text-navy">{dest.route}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8. CLIENT TESTIMONIALS */}
      <section className="py-16 bg-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-extrabold uppercase tracking-widest text-crimson">
              Client Testimonials
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-navy">
              What Hospital Directors &amp; Lab Leaders Say
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.author}
                className="rounded-2xl bg-white border border-navy/10 shadow-glass p-6 sm:p-7 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <Quote className="w-7 h-7 text-coral" />
                  <p className="text-sm text-slate-700 leading-relaxed">“{t.quote}”</p>
                </div>
                <div className="pt-4 border-t border-navy/10 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-extrabold text-navy">{t.author}</p>
                    <p className="text-xs text-slate-500">{t.role}</p>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface border border-navy/10 text-[11px] font-bold text-navy shrink-0">
                    <CountryFlag code={t.flag} className="w-4 h-3 rounded-[2px]" />
                    <span>{t.country}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. LATEST FROM KIZLAB BLOG (3 ARTICLES) */}
      <section className="py-16 bg-white border-y border-navy/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-crimson">
                KIZLAB Clinical Journal
              </p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-navy">
                Latest Biomedical Guides &amp; Industry Insights
              </h2>
            </div>
            <Link
              to="/blog"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-crimson hover:text-crimson-dark"
            >
              View All Articles <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {BLOG_POSTS.slice(0, 3).map((post) => (
              <article
                key={post.slug}
                className="group rounded-2xl bg-surface border border-navy/10 overflow-hidden flex flex-col hover:shadow-glass-lg transition-all"
              >
                <Link to={`/blog/${post.slug}`} className="block h-48 overflow-hidden bg-slate-200">
                  <img
                    src={post.image}
                    alt={post.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </Link>
                <div className="p-5 flex-1 flex flex-col bg-white">
                  <div className="flex items-center justify-between text-[11px] text-slate-500 mb-2">
                    <span className="font-bold text-crimson">{post.category}</span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> {post.date}
                    </span>
                  </div>
                  <Link to={`/blog/${post.slug}`}>
                    <h3 className="text-base font-extrabold text-navy group-hover:text-crimson transition-colors leading-snug line-clamp-2">
                      {post.title}
                    </h3>
                  </Link>
                  <p className="mt-2 text-xs text-slate-600 leading-relaxed line-clamp-3 flex-1">
                    {post.excerpt}
                  </p>
                  <Link
                    to={`/blog/${post.slug}`}
                    className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-navy hover:text-crimson"
                  >
                    Read Article <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 10. DIRECT QUOTATION & CONTACT HUB */}
      <section id="quotation-hub" className="py-16 bg-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Contact Channels */}
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs font-extrabold uppercase tracking-widest text-crimson">
                {dict.contact.eyebrow}
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-navy">{dict.contact.title}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{dict.contact.subtitle}</p>

              <div className="space-y-3 pt-2">
                <a
                  href={CONTACT_INFO.phoneHref}
                  className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-navy/10 shadow-glass hover:border-crimson transition-colors"
                >
                  <div className="w-11 h-11 rounded-xl bg-navy text-white flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold uppercase text-slate-500">{dict.contact.phoneLabel}</div>
                    <div className="text-base font-extrabold text-navy">{CONTACT_INFO.phoneDisplay}</div>
                  </div>
                </a>

                <a
                  href={CONTACT_INFO.whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-navy/10 shadow-glass hover:border-crimson transition-colors"
                >
                  <div className="w-11 h-11 rounded-xl bg-crimson text-white flex items-center justify-center shrink-0">
                    <MessageCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold uppercase text-slate-500">{dict.contact.whatsappLabel}</div>
                    <div className="text-base font-extrabold text-navy">{CONTACT_INFO.whatsappDisplay}</div>
                  </div>
                </a>

                <a
                  href={CONTACT_INFO.emailHref}
                  className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-navy/10 shadow-glass hover:border-crimson transition-colors"
                >
                  <div className="w-11 h-11 rounded-xl bg-rose-tint text-crimson border border-coral/40 flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold uppercase text-slate-500">{dict.contact.emailLabel}</div>
                    <div className="text-base font-extrabold text-navy truncate">{CONTACT_INFO.email}</div>
                  </div>
                </a>

                {/* Jinja City HQ Map Card */}
                <div className="rounded-2xl bg-white border border-navy/10 shadow-glass overflow-hidden">
                  <div className="px-4 py-3 flex items-center justify-between gap-2 border-b border-navy/10">
                    <div>
                      <div className="text-[11px] font-bold uppercase text-crimson">Headquarters Location</div>
                      <div className="text-xs sm:text-sm font-extrabold text-navy">{CONTACT_INFO.address}</div>
                    </div>
                    <a
                      href={CONTACT_INFO.mapDirectionsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-bold text-crimson hover:text-crimson-dark shrink-0"
                    >
                      Directions →
                    </a>
                  </div>
                  <iframe
                    title="KIZLAB Location — Gabula Road, Jinja City, Uganda"
                    src={CONTACT_INFO.mapEmbedUrl}
                    className="w-full h-52 border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </div>
            </div>

            {/* Embedded Quotation Form */}
            <div className="lg:col-span-7">
              <div className="rounded-3xl bg-white border border-navy/10 shadow-glass p-6 sm:p-8">
                {submitted ? (
                  <div className="py-10 text-center space-y-3">
                    <CheckCircle2 className="w-14 h-14 text-crimson mx-auto" />
                    <h3 className="text-xl font-extrabold text-navy">{dict.contact.successTitle}</h3>
                    <p className="text-sm text-slate-600 max-w-md mx-auto">{dict.contact.successDesc}</p>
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
                        className="w-full px-4 py-3 rounded-xl border border-navy/15 bg-white text-sm text-navy focus:outline-none focus:ring-2 focus:ring-crimson/40"
                      />
                      <input
                        type="text"
                        placeholder={dict.contact.organization}
                        value={quoteForm.organization}
                        onChange={(e) => setQuoteForm({ ...quoteForm, organization: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-navy/15 bg-white text-sm text-navy focus:outline-none focus:ring-2 focus:ring-crimson/40"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <input
                        type="email"
                        required
                        placeholder={dict.contact.email}
                        value={quoteForm.email}
                        onChange={(e) => setQuoteForm({ ...quoteForm, email: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-navy/15 bg-white text-sm text-navy focus:outline-none focus:ring-2 focus:ring-crimson/40"
                      />
                      <input
                        type="tel"
                        required
                        placeholder={dict.contact.phone}
                        value={quoteForm.phone}
                        onChange={(e) => setQuoteForm({ ...quoteForm, phone: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-navy/15 bg-white text-sm text-navy focus:outline-none focus:ring-2 focus:ring-crimson/40"
                      />
                    </div>
                    <select
                      value={quoteForm.region}
                      onChange={(e) => setQuoteForm({ ...quoteForm, region: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-navy/15 bg-white text-sm text-navy focus:outline-none focus:ring-2 focus:ring-crimson/40"
                    >
                      <option value="Uganda">Uganda (Nationwide Delivery)</option>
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
          </div>
        </div>
      </section>

      <ProductDetailModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </div>
  );
}
