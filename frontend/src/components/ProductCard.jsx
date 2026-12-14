import { useState } from 'react';
import { Check, Eye, Heart, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useQuote } from '../context/QuoteContext';
import { useLanguage } from '../context/LanguageContext';

export default function ProductCard({ product, onSelect }) {
  const { isWishlisted, toggleWishlist } = useAuth();
  const { addToQuote, isInQuote } = useQuote();
  const { dict } = useLanguage();
  const [imgFailed, setImgFailed] = useState(false);

  const saved = isWishlisted(product.docId);
  const quoted = isInQuote(product.docId);
  const src = !imgFailed && product.imageUrl ? product.imageUrl : '/kizlab-logo.jpg';
  const isFallback = !product.imageUrl || imgFailed;

  return (
    <article className="group rounded-2xl bg-white border border-navy/10 shadow-glass overflow-hidden flex flex-col hover:shadow-glass-lg hover:-translate-y-0.5 transition-all duration-200">
      {/* Image Container — generous full-bleed product framing */}
      <div className="relative h-60 sm:h-64 bg-white flex items-center justify-center p-1.5 sm:p-2 overflow-hidden border-b border-navy/5">
        <img
          src={src}
          alt={product.name}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className={`transition-transform duration-300 group-hover:scale-105 ${
            isFallback ? 'opacity-40 max-h-28 object-contain' : 'w-[94%] h-[94%] object-contain'
          }`}
        />

        {/* Category Pill */}
        <span className="absolute top-3 left-3 max-w-[72%] truncate px-2.5 py-1 rounded-full text-[11px] font-semibold bg-surface/95 text-navy border border-navy/10 backdrop-blur-sm">
          {product.category}
        </span>

        {/* Wishlist Heart */}
        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label="Save to Wishlist"
          className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center border backdrop-blur-md transition-colors ${
            saved
              ? 'bg-crimson text-white border-crimson'
              : 'bg-white/95 text-slate-500 border-navy/10 hover:text-crimson hover:border-coral'
          }`}
        >
          <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Body */}
      <div className="p-4 flex-1 flex flex-col">
        {product.model && (
          <p className="text-[11px] font-bold uppercase tracking-wider text-crimson mb-1 truncate">
            {product.model}
          </p>
        )}
        <h3
          onClick={() => onSelect?.(product)}
          className="text-[15px] font-bold text-navy line-clamp-2 cursor-pointer hover:text-crimson transition-colors leading-snug"
        >
          {product.name}
        </h3>
        <p className="mt-2 text-[13px] text-slate-600 line-clamp-2 leading-relaxed flex-1">
          {product.summary || product.description}
        </p>

        {/* Actions */}
        <div className="mt-4 pt-3 border-t border-navy/10 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onSelect?.(product)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-navy bg-surface hover:bg-slate-200/70 border border-navy/10 transition-colors"
          >
            <Eye className="w-3.5 h-3.5 text-slate-600" />
            {dict.featured.viewSpecs}
          </button>

          <button
            type="button"
            onClick={() => addToQuote(product)}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
              quoted
                ? 'bg-navy text-white'
                : 'bg-crimson text-white hover:bg-crimson-dark'
            }`}
          >
            {quoted ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            {quoted ? dict.featured.inQuote : dict.featured.addToQuote}
          </button>
        </div>
      </div>
    </article>
  );
}
