import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Globe2, MapPin } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const REGIONS = [
  {
    country: 'Uganda',
    hub: 'Kampala Headquarters & Biomedical Workshop',
    corridors: 'Nationwide delivery across Central, Western, Eastern & Northern Uganda',
    highlights: [
      'Central biomedical engineering workshop & spare-parts depot',
      'Direct support for national & regional referral hospitals, private clinics, and research labs',
      'Same-week commissioning, calibration & preventive maintenance response',
    ],
  },
  {
    country: 'Democratic Republic of the Congo (DRC)',
    hub: 'Francophone Clinical & Cross-Border Desk',
    corridors: 'Goma, Bukavu, Beni, Bunia, Lubumbashi & Kinshasa via Mpondwe / Bunagana corridors',
    highlights: [
      'Bilingual (Français & English) technical quotations, manuals, and user training',
      'Streamlined cross-border export documentation and heavy-equipment freight',
      'Cold-chain compliant reagent & diagnostic analyzer deployment',
    ],
  },
  {
    country: 'South Sudan',
    hub: 'Institutional & Humanitarian Supply Corridor',
    corridors: 'Juba, Wau, Malakal & regional health facilities via Nimule transit corridor',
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

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6">
        {REGIONS.map((r) => (
          <div key={r.country} className="rounded-3xl glass-card p-7 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tint text-medical text-xs font-bold border border-aqua/40">
                <MapPin className="w-3.5 h-3.5" />
                {r.hub}
              </span>
              <h2 className="text-2xl font-extrabold text-navy">{r.country}</h2>
              <p className="text-xs font-semibold text-navy/70">{r.corridors}</p>
            </div>
            <div className="lg:col-span-7 space-y-2.5">
              {r.highlights.map((h) => (
                <div key={h} className="flex items-start gap-2.5 text-sm text-navy/80">
                  <CheckCircle2 className="w-4 h-4 text-medical shrink-0 mt-0.5" />
                  <span>{h}</span>
                </div>
              ))}
            </div>
          </div>
        ))}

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
