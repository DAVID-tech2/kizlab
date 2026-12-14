import { Link } from 'react-router-dom';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { CONTACT_INFO, DISCIPLINES } from '../lib/disciplines';

export default function Footer() {
  const { dict } = useLanguage();

  return (
    <footer className="bg-navy text-white border-t border-aqua/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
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
                <div className="text-[11px] font-semibold uppercase tracking-wider text-aqua">
                  {dict.brandTagline}
                </div>
              </div>
            </div>
            <p className="text-sm text-white/75 leading-relaxed">{dict.footer.desc}</p>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-aqua/20 text-aqua border border-aqua/40">
                <MapPin className="w-3 h-3" />
                HQ: Uganda (Main Branch)
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-white/10 text-tint border border-white/15">
                Supplying DRC &amp; South Sudan
              </span>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-aqua mb-4">
              {dict.footer.quickLinks}
            </h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li><Link to="/" className="hover:text-aqua transition-colors">{dict.nav.overview}</Link></li>
              <li><Link to="/catalogue" className="hover:text-aqua transition-colors">{dict.nav.catalogue}</Link></li>
              <li><Link to="/services" className="hover:text-aqua transition-colors">{dict.nav.services}</Link></li>
              <li><Link to="/regions" className="hover:text-aqua transition-colors">{dict.nav.regions}</Link></li>
              <li><Link to="/about" className="hover:text-aqua transition-colors">{dict.nav.about}</Link></li>
              <li><Link to="/contact" className="hover:text-aqua transition-colors">{dict.nav.contact}</Link></li>
            </ul>
          </div>

          {/* Key Divisions */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-aqua mb-4">
              {dict.footer.divisions}
            </h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              {DISCIPLINES.slice(0, 6).map((d) => (
                <li key={d.id}>
                  <Link
                    to={`/catalogue?discipline=${d.id}`}
                    className="hover:text-aqua transition-colors"
                  >
                    {d.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-aqua mb-4">
              {dict.footer.contactUs}
            </h3>
            <ul className="space-y-3 text-sm text-white/85">
              <li>
                <a href={CONTACT_INFO.phoneHref} className="flex items-center gap-2.5 hover:text-aqua transition-colors">
                  <Phone className="w-4 h-4 text-aqua shrink-0" />
                  <span>{CONTACT_INFO.phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={CONTACT_INFO.whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 hover:text-aqua transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-aqua shrink-0" />
                  <span>WhatsApp: {CONTACT_INFO.whatsappDisplay}</span>
                </a>
              </li>
              <li>
                <a href={CONTACT_INFO.emailHref} className="flex items-center gap-2.5 hover:text-aqua transition-colors">
                  <Mail className="w-4 h-4 text-aqua shrink-0" />
                  <span>{CONTACT_INFO.email}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
          <p>© {new Date().getFullYear()} KIZLAB. {dict.footer.rights}</p>
          <p>Uganda · Democratic Republic of the Congo · South Sudan</p>
        </div>
      </div>
    </footer>
  );
}
