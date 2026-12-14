import { Link } from 'react-router-dom';
import { Mail, MessageCircle, Phone } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { CONTACT_INFO, DISCIPLINES } from '../lib/disciplines';
import { CountryFlag } from './CountryFlag';

export default function Footer() {
  const { dict } = useLanguage();

  return (
    <footer className="bg-navy text-white border-t border-coral/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/kizlab-logo.jpg"
                alt="KIZLAB"
                className="h-14 w-14 rounded-2xl object-contain bg-white p-1.5 shadow-md"
              />
              <div>
                <div className="text-2xl font-extrabold tracking-tight text-white">KIZLAB</div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-coral">
                  {dict.brandTagline}
                </div>
              </div>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">{dict.footer.desc}</p>

            {/* Country Flags */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-white/10 text-white border border-coral/30">
                <CountryFlag code="UG" className="w-4 h-3 rounded-[2px]" />
                Uganda (HQ)
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-white/5 text-slate-200 border border-white/10">
                <CountryFlag code="CD" className="w-4 h-3 rounded-[2px]" />
                DRC
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-white/5 text-slate-200 border border-white/10">
                <CountryFlag code="SS" className="w-4 h-3 rounded-[2px]" />
                South Sudan
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-white/5 text-slate-200 border border-white/10">
                <CountryFlag code="TR" className="w-4 h-3 rounded-[2px]" />
                Türkiye (Sourcing)
              </span>
            </div>

            {/* Social Media Icons: Facebook, TikTok, LinkedIn, WhatsApp */}
            <div className="flex items-center gap-2.5 pt-2">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="KIZLAB on Facebook"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-crimson text-white flex items-center justify-center transition-colors"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
                </svg>
              </a>
              <a
                href="https://tiktok.com"
                target="_blank"
                rel="noreferrer"
                aria-label="KIZLAB on TikTok"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-crimson text-white flex items-center justify-center transition-colors"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                </svg>
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="KIZLAB on LinkedIn"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-crimson text-white flex items-center justify-center transition-colors"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
              </a>
              <a
                href={CONTACT_INFO.whatsappHref}
                target="_blank"
                rel="noreferrer"
                aria-label="KIZLAB on WhatsApp"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-crimson text-white flex items-center justify-center transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-coral mb-4">
              {dict.footer.quickLinks}
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li><Link to="/" className="hover:text-coral transition-colors">{dict.nav.overview}</Link></li>
              <li><Link to="/catalogue" className="hover:text-coral transition-colors">{dict.nav.catalogue}</Link></li>
              <li><Link to="/services" className="hover:text-coral transition-colors">{dict.nav.services}</Link></li>
              <li><Link to="/regions" className="hover:text-coral transition-colors">{dict.nav.regions}</Link></li>
              <li><Link to="/blog" className="hover:text-coral transition-colors">{dict.nav.blog || 'Blog'}</Link></li>
              <li><Link to="/about" className="hover:text-coral transition-colors">{dict.nav.about}</Link></li>
              <li><Link to="/contact" className="hover:text-coral transition-colors">{dict.nav.contact}</Link></li>
            </ul>
          </div>

          {/* Key Divisions */}
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-coral mb-4">
              {dict.footer.divisions}
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              {DISCIPLINES.slice(0, 6).map((d) => (
                <li key={d.id}>
                  <Link
                    to={`/catalogue?discipline=${d.id}`}
                    className="hover:text-coral transition-colors"
                  >
                    {d.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-coral mb-4">
              {dict.footer.contactUs}
            </h3>
            <ul className="space-y-3 text-sm text-slate-200">
              <li>
                <a href={CONTACT_INFO.phoneHref} className="flex items-center gap-2.5 hover:text-coral transition-colors">
                  <Phone className="w-4 h-4 text-coral shrink-0" />
                  <span>{CONTACT_INFO.phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={CONTACT_INFO.whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 hover:text-coral transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-coral shrink-0" />
                  <span>WhatsApp: {CONTACT_INFO.whatsappDisplay}</span>
                </a>
              </li>
              <li>
                <a href={CONTACT_INFO.emailHref} className="flex items-center gap-2.5 hover:text-coral transition-colors">
                  <Mail className="w-4 h-4 text-coral shrink-0" />
                  <span>{CONTACT_INFO.email}</span>
                </a>
              </li>
              <li className="pt-1 text-xs text-slate-300">
                <strong className="text-white">HQ:</strong> {CONTACT_INFO.address}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-300">
          <p>© {new Date().getFullYear()} KIZLAB (Est. 2026, Uganda). {dict.footer.rights}</p>
          <p>
            Developed by{' '}
            <a
              href="https://aklon.tech"
              target="_blank"
              rel="noreferrer"
              className="font-bold text-coral hover:text-white underline underline-offset-4 transition-colors"
            >
              AKLON
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
