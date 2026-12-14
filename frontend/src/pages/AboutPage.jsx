import { CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import Reveal from '../components/Reveal';

export default function AboutPage() {
  const { dict } = useLanguage();

  return (
    <div className="min-h-screen bg-surface">
      <section className="bg-navy text-white py-14 border-b border-coral/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center gap-8">
          <img
            src="/kizlab-logo.jpg"
            alt="KIZLAB"
            className="w-24 h-24 rounded-3xl object-contain bg-white p-2 shadow-glass-lg shrink-0"
          />
          <div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-coral">
              {dict.nav.about} · Est. 2026 in Uganda
            </p>
            <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold">
              Uganda’s Dedicated Biomedical Equipment &amp; Laboratory Solutions Partner
            </h1>
            <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-3xl">
              Founded in 2026 and operating from our sole headquarters in Uganda, KIZLAB supplies certified medical devices, laboratory chemicals, clinical gadgets, and full-lifecycle biomedical support across Uganda—while also coordinating direct cross-border institutional supply to the Democratic Republic of the Congo and South Sudan.
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            image: '/editorial/lab-microscope.jpg',
            title: 'Clinical Reliability First',
            desc: 'We curate instruments engineered for demanding hospital workloads, stable calibration, and long-term spare parts availability.',
          },
          {
            image: '/hero/hero-5.jpg',
            title: 'Verified Regulatory Standards',
            desc: 'Equipment aligned with ISO 13485, CE Marking, EN 12469, and international biosafety benchmarks sourced directly through our Türkiye & European supply partners.',
          },
          {
            image: '/editorial/lab-chemistry.jpg',
            title: 'Local Engineering Ownership',
            desc: 'From our Jinja City, Uganda headquarters, our specialists support installation, operator training, calibration, and preventive maintenance.',
          },
        ].map((item, i) => (
          <Reveal key={item.title} variant="up" delay={i * 100}>
            <div className="h-full rounded-3xl bg-white border border-navy/10 shadow-glass overflow-hidden flex flex-col hover:-translate-y-1 transition-transform duration-300">
              <div className="h-44 overflow-hidden bg-slate-100">
                <img src={item.image} alt={item.title} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
              </div>
              <div className="p-6 space-y-2.5 flex-1">
                <h2 className="text-lg font-extrabold text-navy">{item.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="rounded-3xl bg-white border border-navy/10 shadow-glass p-8 space-y-4">
          <h2 className="text-2xl font-extrabold text-navy">Our Commitment to Institutional Buyers</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-700">
            {[
              'Founded in 2026 in Uganda — sole main branch & biomedical workshop',
              'Reliable cross-border export & supply to DRC and South Sudan',
              'Transparent, itemized institutional quotations & OEM warranties',
              'Multilingual support in English, Türkçe, and Français',
            ].map((pt) => (
              <div key={pt} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-crimson shrink-0 mt-0.5" />
                <span>{pt}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
