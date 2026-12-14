import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import Reveal from '../components/Reveal';

const PILLARS = [
  {
    image: '/hero/hero-5.jpg',
    title: 'Turnkey Laboratory Design & Equipment Sizing',
    points: [
      'Workflow-based clinical & molecular laboratory planning',
      'Electrical stability, UPS & biosafety airflow specification',
      'Multi-vendor technical alignment & tender documentation',
    ],
  },
  {
    image: '/editorial/hospital-tech.jpg',
    title: 'Global OEM Procurement & Cross-Border Export',
    points: [
      'Direct sourcing of CE & ISO 13485 medical instruments via our Türkiye & European supply partners',
      'Customs clearance & freight dispatch from Uganda to DRC & South Sudan',
      'Temperature-monitored cold-chain delivery for reagents & freezers',
    ],
  },
  {
    image: '/editorial/lab-microscope.jpg',
    title: 'On-Site Commissioning, Calibration & Training',
    points: [
      'Certified installation & factory calibration verification',
      'Hands-on training for biomedical technicians, clinicians & lab staff',
      'Standard operating procedures (SOPs) in English and French',
    ],
  },
  {
    image: '/editorial/lab-chemistry.jpg',
    title: 'Preventive Maintenance Contracts (PMCs) & Spares',
    points: [
      'Scheduled preventive calibration to protect clinical uptime',
      'Genuine OEM spare parts & consumables stocked at our Uganda HQ',
      'Rapid technical support and biomedical troubleshooting',
    ],
  },
];

export default function ServicesPage() {
  const { dict } = useLanguage();

  return (
    <div className="min-h-screen bg-surface">
      <section className="bg-navy text-white py-14 border-b border-coral/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-extrabold uppercase tracking-widest text-coral">
            {dict.nav.services}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold max-w-3xl">{dict.lifecycle.title}</h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl">{dict.lifecycle.subtitle}</p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {PILLARS.map((p, i) => (
            <Reveal key={p.title} variant={i % 2 === 0 ? 'left' : 'right'} delay={(i % 2) * 100}>
              <div className="h-full rounded-3xl bg-white border border-navy/10 shadow-glass overflow-hidden flex flex-col hover:-translate-y-1 transition-transform duration-300">
                <div className="h-48 overflow-hidden bg-slate-100">
                  <img src={p.image} alt={p.title} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="p-7 space-y-4 flex-1">
                  <h2 className="text-xl font-extrabold text-navy">{p.title}</h2>
                  <ul className="space-y-2.5">
                    {p.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <CheckCircle2 className="w-4 h-4 text-crimson shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-12 rounded-3xl bg-navy text-white p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-glass-lg">
          <div className="max-w-2xl">
            <h3 className="text-2xl font-extrabold">Planning a Hospital Wing or Laboratory Upgrade?</h3>
            <p className="mt-2 text-sm text-slate-300">
              Share your floorplan or equipment list with KIZLAB specialists in Uganda for technical sizing and an institutional quotation.
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-crimson hover:bg-crimson-dark text-white font-extrabold text-sm transition-colors shrink-0"
          >
            {dict.hero.ctaSecondary}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
