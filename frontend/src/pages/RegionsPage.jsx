import { Link } from 'react-router-dom';
import { ArrowRight, Building2, CheckCircle2, Globe2, Truck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const DESTINATIONS = [
  {
    country: 'Democratic Republic of the Congo (DRC)',
    badge: 'Cross-Border Supply from Uganda HQ',
    corridors: 'Supplied from Kampala into Goma, Bukavu, Beni, Bunia, Lubumbashi & Kinshasa',
    highlights: [
      'Direct institutional export and freight coordination managed from our Uganda headquarters',
      'Bilingual (Français & English) technical quotations, user manuals, and remote/on-site support',
      'Cold-chain compliant packaging for clinical reagents and diagnostic analyzers',
    ],
  },
  {
    country: 'South Sudan',
    badge: 'Cross-Border Supply from Uganda HQ',
    corridors: 'Supplied from Kampala into Juba, Wau, Malakal & regional health facilities via Nimule',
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
    <div className="min-h-screen bg-gradient-to-b from-tint/35 via-white to-white">
      <section className="bg-navy text-white py-14 border-b border-aqua/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-aqua">
            <Globe2 className="w-4 h-4" />
            {dict.regions.eyebrow}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold max-w-3xl">{dict.regions.title}</h1>
          <p className="text-sm sm:text-base text-white/75 max-w-2xl">{dict.regions.subtitle}</p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
        {/* Main & Only Branch: Uganda */}
        <div className="rounded-3xl bg-navy text-white p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center shadow-glass-lg">
          <div className="lg:col-span-5 space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-aqua/20 text-aqua text-xs font-bold border border-aqua/40">
              <Building2 className="w-3.5 h-3.5" />
              {dict.regions.ugandaRole}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold">Uganda</h2>
            <p className="text-sm text-white/80">
              KIZLAB operates exclusively from our headquarters in Uganda—serving as our central office, biomedical workshop, spare-parts depot, and regional export hub.
            </p>
          </div>
          <div className="lg:col-span-7 space-y-2.5 text-sm text-tint/95">
            {[
              'Main & only KIZLAB physical branch and biomedical engineering workshop in Uganda',
              'Nationwide hospital, clinic, university & diagnostic lab delivery across Uganda',
              'Central customs documentation, inspection & dispatch for all cross-border orders',
            ].map((pt) => (
              <div key={pt} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-aqua shrink-0 mt-0.5" />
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
              <div key={r.country} className="rounded-3xl glass-card p-6 sm:p-8 space-y-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tint text-medical text-xs font-bold border border-aqua/40">
                  <Truck className="w-3.5 h-3.5" />
                  {r.badge}
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold text-navy">{r.country}</h3>
                <p className="text-xs font-semibold text-medical">{r.corridors}</p>
                <div className="space-y-2.5 pt-1">
                  {r.highlights.map((h) => (
                    <div key={h} className="flex items-start gap-2.5 text-sm text-navy/80">
                      <CheckCircle2 className="w-4 h-4 text-medical shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-4 text-center">
          <Link
            to="/catalogue"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-navy hover:bg-medical text-white text-sm font-bold transition-colors"
          >
            {dict.hero.ctaPrimary}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
