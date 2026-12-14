import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Cpu, ShieldCheck, Truck, Wrench } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const PILLARS = [
  {
    icon: Cpu,
    title: 'Turnkey Laboratory Design & Equipment Sizing',
    points: [
      'Workflow-based clinical & molecular lab architecture',
      'Electrical stability, UPS & biosafety HVAC requirement planning',
      'Multi-vendor specification alignment & tender documentation',
    ],
  },
  {
    icon: Truck,
    title: 'Global OEM Procurement & Cross-Border Logistics',
    points: [
      'Direct sourcing of CE & ISO 13485 medical instruments and reagents',
      'Customs clearance & bonded transit into Uganda, DRC, and South Sudan',
      'Temperature-monitored cold-chain delivery for reagents & freezers',
    ],
  },
  {
    icon: ShieldCheck,
    title: 'On-Site Commissioning, IQ/OQ & Staff Training',
    points: [
      'Certified installation & factory calibration verification',
      'Hands-on training for biomedical engineers, clinicians & lab technologists',
      'Standard operating procedures (SOPs) in English and French',
    ],
  },
  {
    icon: Wrench,
    title: 'Preventive Maintenance Contracts (PMCs) & Spares',
    points: [
      'Scheduled preventive calibration to protect clinical uptime',
      'Genuine OEM spare parts & consumables stocked in Kampala',
      'Rapid field dispatch across Uganda, eastern DRC & Juba',
    ],
  },
];

export default function ServicesPage() {
  const { dict } = useLanguage();

  return (
    <div className="min-h-screen bg-gradient-to-b from-tint/35 via-white to-white">
      <section className="bg-navy text-white py-14 border-b border-aqua/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-extrabold uppercase tracking-widest text-aqua">
            {dict.lifecycle.eyebrow}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold max-w-3xl">{dict.lifecycle.title}</h1>
          <p className="text-sm sm:text-base text-white/75 max-w-2xl">{dict.lifecycle.subtitle}</p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {PILLARS.map((p) => {
            const Icon = p.icon;
            return (
              <div key={p.title} className="rounded-3xl glass-card p-7 space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-navy text-aqua flex items-center justify-center">
                  <Icon className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-extrabold text-navy">{p.title}</h2>
                <ul className="space-y-2.5">
                  {p.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5 text-sm text-navy/80">
                      <CheckCircle2 className="w-4 h-4 text-medical shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        <div className="mt-12 rounded-3xl bg-navy text-white p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h3 className="text-2xl font-extrabold">Planning a Hospital Wing or Laboratory Upgrade?</h3>
            <p className="mt-2 text-sm text-white/75">
              Share your floorplan or equipment list with KIZLAB biomedical engineers for a complete technical sizing and institutional quotation.
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-aqua text-navy font-extrabold text-sm hover:bg-tint transition-colors shrink-0"
          >
            {dict.hero.ctaSecondary}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
