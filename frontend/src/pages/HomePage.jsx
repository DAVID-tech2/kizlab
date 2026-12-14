import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import {
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  FlaskConical,
  Globe2,
  Mail,
  MessageCircle,
  Microscope,
  Phone,
  Search,
  ShieldCheck,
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
  const [featured, setFeatured] = useState([]);
  const [totalCount, setTotalCount] = useState(1494);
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
        setTotalCount(products.length);
        const picks = products.filter((p) => p.isFeatured && p.imageUrl).slice(0, 8);
        setFeatured(picks.length >= 4 ? picks : products.slice(0, 8));
      }
    });
  }, []);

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
    <div className="min-h-screen">
      {/* 1. ASYMMETRIC SPLIT HERO */}
      <section className="hero-mesh relative overflow-hidden border-b border-medical/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-tint text-xs font-bold text-medical">
                <Globe2 className="w-4 h-4 text-medical" />
                <span>{dict.hero.badge}</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold text-navy tracking-tight leading-[1.12]">
                {dict.hero.title}
              </h1>

              <p className="text-base sm:text-lg text-navy/75 leading-relaxed max-w-2xl">
                {dict.hero.subtitle}
              </p>

              {/* Live Quick Search */}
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

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/catalogue"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-medical hover:bg-navy text-white text-sm font-bold shadow-glass transition-colors"
                >
                  {dict.hero.ctaPrimary}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#quotation-hub"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl glass-card hover:bg-tint/70 text-navy text-sm font-bold transition-colors"
                >
                  {dict.hero.ctaSecondary}
                </a>
              </div>
            </div>

            {/* Right Floating Glassmorphic Showcase */}
            <div className="lg:col-span-5">
              <div className="relative rounded-3xl glass-card p-6 sm:p-8 space-y-6">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-navy text-tint text-[11px] font-bold uppercase tracking-wider">
                    {dict.hero.featuredCardBadge}
                  </span>
                  <img
                    src="/kizlab-logo.jpg"
                    alt="KIZLAB Emblem"
                    className="w-12 h-12 rounded-xl object-contain bg-white p-1 border border-medical/15 shadow-sm"
                  />
                </div>

                <div>
                  <h2 className="text-xl font-extrabold text-navy">{dict.hero.featuredCardTitle}</h2>
                  <p className="mt-2 text-sm text-navy/75 leading-relaxed">
                    {dict.hero.featuredCardDesc}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-tint/60 border border-aqua/40 p-4">
                    <div className="text-2xl font-extrabold text-navy">{totalCount.toLocaleString()}+</div>
                    <div className="text-xs font-semibold text-medical mt-0.5">{dict.metrics.instruments}</div>
                  </div>
                  <div className="rounded-2xl bg-white border border-medical/15 p-4">
                    <div className="text-2xl font-extrabold text-navy">3</div>
                    <div className="text-xs font-semibold text-medical mt-0.5">{dict.metrics.markets}</div>
                  </div>
                  <div className="rounded-2xl bg-white border border-medical/15 p-4">
                    <div className="text-2xl font-extrabold text-navy">8</div>
                    <div className="text-xs font-semibold text-medical mt-0.5">{dict.metrics.disciplines}</div>
                  </div>
                  <div className="rounded-2xl bg-navy text-white p-4">
                    <div className="text-lg font-extrabold text-aqua">{dict.metrics.supportVal}</div>
                    <div className="text-xs font-semibold text-white/80 mt-0.5">{dict.metrics.support}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. REGIONAL FOOTPRINT (UGANDA, DRC, SOUTH SUDAN) */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10">
            <p className="text-xs font-extrabold uppercase tracking-widest text-medical">
              {dict.regions.eyebrow}
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-navy">
              {dict.regions.title}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-navy/70">{dict.regions.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: dict.regions.ugandaTitle,
                role: dict.regions.ugandaRole,
                desc: dict.regions.ugandaDesc,
                tag: 'HQ · Kampala',
              },
              {
                title: dict.regions.drcTitle,
                role: dict.regions.drcRole,
                desc: dict.regions.drcDesc,
                tag: 'Goma · Bukavu · Kinshasa',
              },
              {
                title: dict.regions.ssTitle,
                role: dict.regions.ssRole,
                desc: dict.regions.ssDesc,
                tag: 'Juba · Regional States',
              },
            ].map((r) => (
              <div
                key={r.title}
                className="rounded-3xl glass-tint p-6 flex flex-col justify-between hover:shadow-glass-lg transition-shadow"
              >
                <div>
                  <span className="inline-block px-3 py-1 rounded-full bg-white text-medical text-[11px] font-bold border border-aqua/40">
                    {r.tag}
                  </span>
                  <h3 className="mt-4 text-xl font-extrabold text-navy">{r.title}</h3>
                  <p className="text-xs font-bold text-medical uppercase tracking-wider mt-1">
                    {r.role}
                  </p>
                  <p className="mt-3 text-sm text-navy/75 leading-relaxed">{r.desc}</p>
                </div>
                <Link
                  to="/regions"
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-navy hover:text-medical"
                >
                  {dict.nav.regions} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. 8 CLINICAL DISCIPLINES BENTO GRID */}
      <section className="py-16 bg-gradient-to-b from-tint/35 to-white border-y border-medical/10">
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
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy hover:bg-medical text-white text-xs font-bold shrink-0"
            >
              {dict.disciplines.viewAll}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {DISCIPLINES.map((d, idx) => (
              <Link
                key={d.id}
                to={`/catalogue?discipline=${d.id}`}
                className={`group rounded-2xl p-6 bg-gradient-to-br ${d.accent} border border-medical/15 hover:border-medical/40 hover:shadow-glass-lg transition-all flex flex-col justify-between ${
                  idx === 0 || idx === 3 ? 'lg:col-span-2' : ''
                }`}
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-white/90 border border-medical/15 flex items-center justify-center text-medical mb-4 group-hover:bg-navy group-hover:text-aqua transition-colors">
                    {idx % 2 === 0 ? <Microscope className="w-5 h-5" /> : <FlaskConical className="w-5 h-5" />}
                  </div>
                  <h3 className="text-base font-extrabold text-navy group-hover:text-medical transition-colors">
                    {d.name}
                  </h3>
                  <p className="mt-2 text-xs text-navy/75 leading-relaxed">{d.shortDesc}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-medical">
                  {dict.disciplines.exploreDivision}
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </Link>
            ))}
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

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featured.map((p) => (
              <ProductCard key={p.docId} product={p} onSelect={setSelectedProduct} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. BIOMEDICAL LIFECYCLE ENGINEERING (WHY KIZLAB) */}
      <section className="py-16 bg-navy text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12">
            <p className="text-xs font-extrabold uppercase tracking-widest text-aqua">
              {dict.lifecycle.eyebrow}
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-white">
              {dict.lifecycle.title}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-white/75">{dict.lifecycle.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {dict.lifecycle.steps.map((step) => (
              <div
                key={step.num}
                className="rounded-3xl bg-white/10 backdrop-blur-md border border-aqua/25 p-6 space-y-3"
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
              <div key={i} className="rounded-2xl glass-card p-6 space-y-3">
                <div className="w-10 h-10 rounded-xl bg-tint text-medical flex items-center justify-center">
                  {i % 2 === 0 ? <Building2 className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
                </div>
                <h3 className="text-base font-extrabold text-navy">{sec.title}</h3>
                <p className="text-xs text-navy/75 leading-relaxed">{sec.desc}</p>
              </div>
            ))}
          </div>

          {/* Compliance Ribbon */}
          <div className="mt-10 rounded-2xl glass-tint px-6 py-4 flex flex-wrap items-center justify-center gap-6 text-xs font-bold text-navy">
            {['ISO 13485 Aligned Supply', 'CE Marked Clinical Systems', 'IQ / OQ / PQ Commissioning', 'OEM Warranty & Local Spares'].map((b) => (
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
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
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
                  <div>
                    <div className="text-xs font-bold uppercase text-medical">{dict.contact.emailLabel}</div>
                    <div className="text-base font-extrabold text-navy">{CONTACT_INFO.email}</div>
                  </div>
                </a>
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
                      <option value="Uganda">Uganda</option>
                      <option value="Democratic Republic of the Congo (DRC)">
                        Democratic Republic of the Congo (DRC)
                      </option>
                      <option value="South Sudan">South Sudan</option>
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
