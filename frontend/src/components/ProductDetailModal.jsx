import { useState } from 'react';
import { Check, CheckCircle2, Globe2, Heart, MessageCircle, Plus, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useQuote } from '../context/QuoteContext';
import { useLanguage } from '../context/LanguageContext';
import { CONTACT_INFO } from '../lib/disciplines';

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/55 backdrop-blur-sm">
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white shadow-glass-lg border border-aqua/40">
        {/* Close */}
        <button
          type="button"
          onClick={onClose}
          className="sticky top-4 float-right mr-4 z-10 w-10 h-10 rounded-full glass-card flex items-center justify-center text-navy hover:bg-tint"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Left Image */}
          <div className="md:col-span-5 space-y-4">
            <div className="rounded-2xl bg-gradient-to-br from-tint/40 to-white border border-medical/15 p-6 flex items-center justify-center h-72">
              <img
                src={src}
                alt={product.name}
                onError={() => setImgFailed(true)}
                className="max-h-full max-w-full object-contain"
              />
            </div>

            <div className="rounded-2xl glass-tint p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-navy">
                <Globe2 className="w-4 h-4 text-medical" />
                {dict.catalogue.regionalNote}
              </div>
              <p className="text-xs text-navy/75 leading-relaxed">
                {product.regionalAvailabilityNote ||
                  'Available for institutional supply, installation & preventive maintenance across Uganda, DRC, and South Sudan.'}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {(product.regions || ['Uganda', 'DRC', 'South Sudan']).map((r) => (
                  <span
                    key={r}
                    className="px-2 py-0.5 rounded-full bg-white text-[11px] font-semibold text-medical border border-aqua/50"
                  >
                    {r}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right Details */}
          <div className="md:col-span-7 space-y-5">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-tint text-navy border border-aqua/50">
                  {product.category}
                </span>
                {product.inStock !== false && (
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {dict.catalogue.inStock}
                  </span>
                )}
              </div>
              <h2 className="text-2xl font-extrabold text-navy leading-snug">{product.name}</h2>
              {product.model && (
                <p className="mt-1 text-sm font-semibold text-medical">
                  {dict.catalogue.model}: {product.model}
                </p>
              )}
            </div>

            <p className="text-sm text-navy/80 leading-relaxed">{product.description}</p>

            {/* Highlights */}
            {Array.isArray(product.highlights) && product.highlights.length > 0 && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-medical mb-2">
                  {dict.catalogue.highlights}
                </h3>
                <ul className="space-y-1.5">
                  {product.highlights.map((h, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-navy/80">
                      <CheckCircle2 className="w-4 h-4 text-aqua shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Technical Datasheet */}
            {product.datasheet?.specs?.length > 0 && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-medical mb-2">
                  {dict.catalogue.datasheet}
                </h3>
                <div className="rounded-2xl border border-medical/15 overflow-hidden">
                  <table className="w-full text-xs">
                    <tbody className="divide-y divide-medical/10">
                      {product.datasheet.specs.map((s, idx) => (
                        <tr key={idx} className={idx % 2 === 0 ? 'bg-tint/25' : 'bg-white'}>
                          <td className="px-3.5 py-2.5 font-semibold text-navy w-2/5">{s.label}</td>
                          <td className="px-3.5 py-2.5 text-navy/80">{s.val}</td>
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
                className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-navy hover:bg-medical text-white text-sm font-bold transition-colors"
              >
                {quoted ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                {quoted ? dict.featured.inQuote : dict.featured.requestQuote}
              </button>

              <a
                href={`${CONTACT_INFO.whatsappHref}?text=${waText}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp
              </a>

              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                className={`inline-flex items-center justify-center px-3.5 py-3 rounded-xl border transition-colors ${
                  saved
                    ? 'bg-rose-50 text-rose-600 border-rose-200'
                    : 'bg-white text-navy/70 border-medical/20 hover:bg-tint/50'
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
