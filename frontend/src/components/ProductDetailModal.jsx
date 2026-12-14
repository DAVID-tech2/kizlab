import { useState } from 'react';
import { Check, CheckCircle2, Heart, MessageCircle, Plus, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useQuote } from '../context/QuoteContext';
import { useLanguage } from '../context/LanguageContext';
import { CONTACT_INFO } from '../lib/disciplines';
import { CountryFlag } from './CountryFlag';

export default function ProductDetailModal({ product, onClose }) {
  const { isWishlisted, toggleWishlist } = useAuth();
  const { addToQuote, isInQuote, setDrawerOpen } = useQuote();
  const { dict } = useLanguage();
  const [imgFailed, setImgFailed] = useState(false);

  if (!product) return null;

  const saved = isWishlisted(product.docId);
  const quoted = isInQuote(product.docId);
  const src = !imgFailed && product.imageUrl ? product.imageUrl : '/kizlab-logo.jpg';
  const waText = encodeURIComponent(
    `Hello KIZLAB, I would like a quotation and technical datasheet for: ${product.name}${
      product.model ? ` (Model: ${product.model})` : ''
    }.`
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/60 backdrop-blur-sm">
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white shadow-glass-lg border border-navy/15 animate-modal-pop">
        <button
          type="button"
          onClick={onClose}
          className="sticky top-4 float-right mr-4 z-10 w-10 h-10 rounded-full glass-card flex items-center justify-center text-navy hover:bg-rose-tint hover:text-crimson"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Left Image */}
          <div className="md:col-span-5 space-y-4">
            <div className="rounded-2xl bg-surface border border-navy/10 p-6 flex items-center justify-center h-72">
              <img
                src={src}
                alt={product.name}
                onError={() => setImgFailed(true)}
                className="max-h-full max-w-full object-contain"
              />
            </div>

            <div className="rounded-2xl bg-surface border border-navy/10 p-4 space-y-2.5">
              <div className="text-xs font-extrabold uppercase tracking-wider text-navy">
                {dict.catalogue.regionalNote}
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Supplied from KIZLAB’s Uganda headquarters with nationwide delivery and cross-border export logistics.
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white text-[11px] font-semibold text-navy border border-navy/10">
                  <CountryFlag code="UG" className="w-4 h-3 rounded-[2px]" /> Uganda
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white text-[11px] font-semibold text-navy border border-navy/10">
                  <CountryFlag code="CD" className="w-4 h-3 rounded-[2px]" /> DRC
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white text-[11px] font-semibold text-navy border border-navy/10">
                  <CountryFlag code="SS" className="w-4 h-3 rounded-[2px]" /> South Sudan
                </span>
              </div>
            </div>
          </div>

          {/* Right Details */}
          <div className="md:col-span-7 space-y-5">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-tint text-crimson border border-coral/40">
                  {product.category}
                </span>
                {product.inStock !== false && (
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-surface text-navy border border-navy/15">
                    {dict.catalogue.inStock}
                  </span>
                )}
              </div>
              <h2 className="text-2xl font-extrabold text-navy leading-snug">{product.name}</h2>
              {product.model && (
                <p className="mt-1 text-sm font-semibold text-crimson">
                  {dict.catalogue.model}: {product.model}
                </p>
              )}
            </div>

            <p className="text-sm text-slate-700 leading-relaxed">{product.description}</p>

            {/* Highlights */}
            {Array.isArray(product.highlights) && product.highlights.length > 0 && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-navy mb-2">
                  {dict.catalogue.highlights}
                </h3>
                <ul className="space-y-1.5">
                  {product.highlights.map((h, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-crimson shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Technical Datasheet */}
            {product.datasheet?.specs?.length > 0 && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-navy mb-2">
                  {dict.catalogue.datasheet}
                </h3>
                <div className="rounded-2xl border border-navy/10 overflow-hidden">
                  <table className="w-full text-xs">
                    <tbody className="divide-y divide-navy/10">
                      {product.datasheet.specs.map((s, idx) => (
                        <tr key={idx} className={idx % 2 === 0 ? 'bg-surface' : 'bg-white'}>
                          <td className="px-3.5 py-2.5 font-semibold text-navy w-2/5">{s.label}</td>
                          <td className="px-3.5 py-2.5 text-slate-700">{s.val}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="pt-2 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => {
                  addToQuote(product);
                  setDrawerOpen(true);
                  onClose();
                }}
                className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-crimson hover:bg-crimson-dark text-white text-sm font-bold transition-colors"
              >
                {quoted ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                {quoted ? dict.featured.inQuote : dict.featured.requestQuote}
              </button>

              <a
                href={`${CONTACT_INFO.whatsappHref}?text=${waText}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-navy hover:bg-slate-800 text-white text-sm font-bold transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp
              </a>

              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                className={`inline-flex items-center justify-center px-3.5 py-3 rounded-xl border transition-colors ${
                  saved
                    ? 'bg-rose-tint text-crimson border-coral'
                    : 'bg-white text-slate-600 border-navy/15 hover:bg-surface'
                }`}
                aria-label="Wishlist"
              >
                <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
