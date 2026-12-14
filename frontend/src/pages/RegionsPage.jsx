import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { CountryFlag } from '../components/CountryFlag';

const DESTINATIONS = [
  {
    flag: 'CD',
    country: 'Democratic Republic of the Congo (DRC)',
    badge: 'Cross-Border Supply from Uganda HQ',
    corridors: 'Dispatched from Uganda to Goma, Bukavu, Beni, Bunia, Lubumbashi & Kinshasa',
    highlights: [
      'Direct institutional export and freight coordination managed from our Uganda headquarters',
      'Bilingual (Français & English) technical quotations, user manuals, and technical support',
      'Cold-chain compliant packaging for clinical reagents and diagnostic analyzers',
    ],
  },
  {
    flag: 'SS',
    country: 'South Sudan',
    badge: 'Cross-Border Supply from Uganda HQ',
    corridors: 'Dispatched from Uganda to Juba, Wau, Malakal & regional health facilities via Nimule',
    highlights: [
      'Dedicated procurement for referral hospitals, UN agencies, and international NGOs',
      'Solar-ready and voltage-protected clinical equipment configurations',
      'Turnkey laboratory kits, biosafety cabinets, autoclaves, and cold-storage units',
    ],
  },
];

export default function RegionsPage() {
  const { dict } = useLanguage();

  return (
    <div className="min-h-screen bg-surface">
      <section className="bg-navy text-white py-14 border-b border-coral/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-extrabold uppercase tracking-widest text-coral">
            {dict.regions.eyebrow}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold max-w-3xl">{dict.regions.title}</h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl">{dict.regions.subtitle}</p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
        {/* Main & Only Branch: Uganda */}
        <div className="rounded-3xl bg-navy text-white p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center shadow-glass-lg">
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center gap-3">
              <CountryFlag code="UG" className="w-10 h-7 rounded shadow-sm border border-white/20" />
              <span className="px-3 py-1 rounded-full bg-crimson text-white text-xs font-bold">
                {dict.regions.ugandaRole}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold">Uganda — Gabula Road, Jinja City</h2>
            <p className="text-sm sm:text-base text-slate-300">
              Founded in 2026, KIZLAB operates from our headquarters on Gabula Road, Jinja City, Uganda—serving as our central biomedical workshop, spare-parts depot, and regional dispatch hub.
            </p>
          </div>
          <div className="lg:col-span-7 space-y-2.5 text-sm sm:text-base text-slate-200">
            {[
              'KIZLAB headquarters and biomedical engineering workshop on Gabula Road, Jinja City',
              'Nationwide hospital, clinic, university & diagnostic lab delivery across Uganda',
              'Central customs documentation, inspection & dispatch for all cross-border orders',
            ].map((pt) => (
              <div key={pt} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-coral shrink-0 mt-0.5" />
                <span>{pt}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Cross-Border Supply Destinations */}
        <div className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-extrabold text-navy">
            Cross-Border Supply &amp; Delivery Destinations
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {DESTINATIONS.map((r) => (
              <div key={r.country} className="rounded-3xl bg-white border border-navy/10 shadow-glass p-6 sm:p-8 space-y-4">
                <div className="flex items-center gap-3">
                  <CountryFlag code={r.flag} className="w-9 h-6 rounded shadow-sm border border-navy/10" />
                  <span className="px-3 py-1 rounded-full bg-rose-tint text-crimson text-xs font-bold border border-coral/40">
                    {r.badge}
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-navy">{r.country}</h3>
                <p className="text-xs font-semibold text-slate-500">{r.corridors}</p>
                <div className="space-y-2.5 pt-1">
                  {r.highlights.map((h) => (
                    <div key={h} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-crimson shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Direct Sourcing Partner: Türkiye */}
        <div className="rounded-3xl bg-white border border-navy/10 shadow-glass p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex items-center gap-3">
              <CountryFlag code="TR" className="w-9 h-6 rounded shadow-sm border border-navy/10" />
              <span className="px-3 py-1 rounded-full bg-rose-tint text-crimson text-xs font-bold border border-coral/40">
                Direct Manufacturing &amp; Sourcing Partner
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-navy">Türkiye — Netumed Strategic Alliance</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              KIZLAB partners directly with Netumed in Türkiye to source European CE and ISO 13485 certified medical equipment, laboratory systems, and genuine OEM spare parts for delivery to our Uganda headquarters and regional institutional clients.
            </p>
          </div>
          <div className="flex flex-col gap-2 shrink-0">
            <a
              href="tel:+905333767543"
              className="px-4 py-2.5 rounded-xl bg-navy text-white text-xs font-bold text-center"
            >
              Türkiye Desk: +90 533 376 75 43
            </a>
            <a
              href="https://www.netumed.com"
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2.5 rounded-xl border border-navy/15 text-navy hover:bg-surface text-xs font-bold text-center"
            >
              www.netumed.com ↗
            </a>
          </div>
        </div>

        <div className="pt-4 text-center">
          <Link
            to="/catalogue"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-crimson hover:bg-crimson-dark text-white text-sm font-bold transition-colors"
          >
            Explore 2,000+ Products
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
