import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Filter, Search, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { DISCIPLINES } from '../lib/disciplines';
import { loadCatalog } from '../lib/catalog';
import ProductCard from '../components/ProductCard';
import ProductDetailModal from '../components/ProductDetailModal';

const PAGE_SIZE = 24;

export default function CataloguePage() {
  const { dict } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [discipline, setDiscipline] = useState(searchParams.get('discipline') || 'all');
  const [category, setCategory] = useState(searchParams.get('cat') || 'all');
  const [page, setPage] = useState(1);

  useEffect(() => {
    setQuery(searchParams.get('q') || '');
    setDiscipline(searchParams.get('discipline') || 'all');
    setCategory(searchParams.get('cat') || 'all');
    setPage(1);
  }, [searchParams]);

  useEffect(() => {
    loadCatalog().then(({ products: p, categories: c }) => {
      setProducts(p);
      setCategories(c);
      setLoading(false);
    });
  }, []);

  const visibleCategories = useMemo(() => {
    if (discipline === 'all') return categories;
    return categories.filter((c) => c.discipline === discipline);
  }, [categories, discipline]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (discipline !== 'all' && p.discipline !== discipline) return false;
      if (category !== 'all' && p.categorySlug !== category) return false;
      if (q) {
        const hay = `${p.name} ${p.model || ''} ${p.category || ''} ${p.description || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, discipline, category, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function updateFilter(next) {
    const params = new URLSearchParams();
    const nq = next.q !== undefined ? next.q : query;
    const nd = next.discipline !== undefined ? next.discipline : discipline;
    const nc = next.cat !== undefined ? next.cat : category;
    if (nq) params.set('q', nq);
    if (nd && nd !== 'all') params.set('discipline', nd);
    if (nc && nc !== 'all') params.set('cat', nc);
    setSearchParams(params);
    setPage(1);
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-tint/35 via-white to-white">
      {/* Header Banner */}
      <section className="bg-navy text-white py-12 border-b border-aqua/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl sm:text-4xl font-extrabold">{dict.catalogue.title}</h1>
          <p className="mt-2 text-sm sm:text-base text-white/75 max-w-2xl">
            {dict.catalogue.subtitle}
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Search & Filter Controls */}
        <div className="rounded-2xl glass-card p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-6 relative">
              <Search className="w-4 h-4 text-medical absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder={dict.catalogue.searchPlaceholder}
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-medical/25 bg-white text-sm text-navy focus:outline-none focus:ring-2 focus:ring-aqua"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => updateFilter({ q: '' })}
                  className="absolute right-3 top-3 text-navy/50 hover:text-navy"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="md:col-span-4 relative">
              <Filter className="w-4 h-4 text-medical absolute left-3.5 top-3.5 pointer-events-none" />
              <select
                value={category}
                onChange={(e) => updateFilter({ cat: e.target.value })}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-medical/25 bg-white text-sm text-navy focus:outline-none focus:ring-2 focus:ring-aqua"
              >
                <option value="all">{dict.catalogue.allCategories} ({visibleCategories.length})</option>
                {visibleCategories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name} ({c.productCount})
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2 flex items-center justify-end">
              {(query || discipline !== 'all' || category !== 'all') && (
                <button
                  type="button"
                  onClick={() => updateFilter({ q: '', discipline: 'all', cat: 'all' })}
                  className="w-full py-2.5 px-3 rounded-xl bg-tint/80 hover:bg-aqua/40 text-navy text-xs font-bold"
                >
                  {dict.catalogue.clearFilters}
                </button>
              )}
            </div>
          </div>

          {/* Discipline Pills */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => updateFilter({ discipline: 'all', cat: 'all' })}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                discipline === 'all'
                  ? 'bg-navy text-white'
                  : 'bg-white text-navy/75 border border-medical/20 hover:bg-tint/60'
              }`}
            >
              {dict.catalogue.allDisciplines}
            </button>
            {DISCIPLINES.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => updateFilter({ discipline: d.id, cat: 'all' })}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                  discipline === d.id
                    ? 'bg-medical text-white'
                    : 'bg-white text-navy/75 border border-medical/20 hover:bg-tint/60'
                }`}
              >
                {d.name}
              </button>
            ))}
          </div>
        </div>

        {/* Count Bar */}
        <div className="flex items-center justify-between text-xs font-semibold text-navy/70">
          <span>
            {dict.catalogue.showing} <strong className="text-navy">{paginated.length}</strong>{' '}
            {dict.catalogue.of} <strong className="text-navy">{filtered.length}</strong>{' '}
            {dict.catalogue.products}
          </span>
          <span>
            Page {currentPage} / {totalPages}
          </span>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-80 rounded-2xl bg-tint/40 animate-pulse" />
            ))}
          </div>
        ) : paginated.length === 0 ? (
          <div className="rounded-3xl glass-card p-12 text-center space-y-4">
            <p className="text-sm font-semibold text-navy/75">{dict.catalogue.noResults}</p>
            <button
              type="button"
              onClick={() => updateFilter({ q: '', discipline: 'all', cat: 'all' })}
              className="px-5 py-2.5 rounded-xl bg-navy text-white text-xs font-bold"
            >
              {dict.catalogue.clearFilters}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {paginated.map((p) => (
              <ProductCard key={p.docId} product={p} onSelect={setSelectedProduct} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-6">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => {
                setPage((p) => Math.max(1, p - 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1 px-4 py-2 rounded-xl border border-medical/25 bg-white text-xs font-bold text-navy disabled:opacity-40 hover:bg-tint/50"
            >
              <ChevronLeft className="w-4 h-4" /> Prev
            </button>
            <span className="px-4 py-2 rounded-xl bg-navy text-white text-xs font-bold">
              {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => {
                setPage((p) => Math.min(totalPages, p + 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1 px-4 py-2 rounded-xl border border-medical/25 bg-white text-xs font-bold text-navy disabled:opacity-40 hover:bg-tint/50"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      <ProductDetailModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </div>
  );
}
