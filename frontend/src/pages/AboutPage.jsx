import { Award, CheckCircle2, HeartPulse, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function AboutPage() {
  const { dict } = useLanguage();

  return (
    <div className="min-h-screen bg-gradient-to-b from-tint/35 via-white to-white">
      <section className="bg-navy text-white py-14 border-b border-aqua/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center gap-8">
          <img
            src="/kizlab-logo.jpg"
            alt="KIZLAB"
            className="w-24 h-24 rounded-3xl object-contain bg-white p-2 shadow-glass-lg shrink-0"
          />
          <div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-aqua">
              {dict.nav.about}
            </p>
            <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold">
              Uganda’s Dedicated Biomedical Equipment &amp; Laboratory Solutions Partner
            </h1>
            <p className="mt-3 text-sm sm:text-base text-white/75 max-w-3xl">
              Operating from our sole headquarters and branch in Uganda, KIZLAB supplies certified medical devices, laboratory chemicals, clinical gadgets, and full-lifecycle biomedical support across Uganda, while also fulfilling cross-border institutional supply orders to the Democratic Republic of the Congo and South Sudan.
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            icon: HeartPulse,
            title: 'Clinical Reliability First',
            desc: 'We curate instruments engineered for demanding hospital workloads, stable calibration, and long-term spare parts availability.',
          },
          {
            icon: ShieldCheck,
            title: 'Verified Regulatory Standards',
            desc: 'Equipment aligned with ISO 13485, CE Marking, EN 12469, and international biosafety benchmarks.',
          },
          {
            icon: Award,
            title: 'Full-Lifecycle Ownership',
            desc: 'From our Uganda base, our specialists stay engaged beyond delivery—supporting installation, operator training, and preventive maintenance.',
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="rounded-3xl glass-card p-7 space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-tint text-medical flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-extrabold text-navy">{item.title}</h2>
              <p className="text-sm text-navy/75 leading-relaxed">{item.desc}</p>
            </div>
          );
        })}
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="rounded-3xl glass-tint p-8 space-y-4">
          <h2 className="text-2xl font-extrabold text-navy">Our Commitment to Institutional Buyers</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-navy/80">
            {[
              'Headquartered in Uganda with nationwide delivery & workshop support',
              'Reliable cross-border export & supply to DRC and South Sudan',
              'Transparent, itemized institutional quotations & OEM warranties',
              'Multilingual support in English, Türkçe, and Français',
            ].map((pt) => (
              <div key={pt} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-medical shrink-0 mt-0.5" />
                <span>{pt}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
