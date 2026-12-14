import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from './firebase';

let catalogPromise = null;

export function clearCatalogCache() {
  catalogPromise = null;
}

/**
 * Loads KIZLAB products & categories from Firestore first.
 * If Firestore is empty or unreachable, falls back gracefully to `/kizlab-catalog.json`.
 */
export async function loadCatalog({ forceRefresh = false } = {}) {
  if (catalogPromise && !forceRefresh) return catalogPromise;

  catalogPromise = (async () => {
    try {
      const [prodSnap, catSnap] = await Promise.all([
        getDocs(query(collection(db, 'products'), where('isActive', '==', true))),
        getDocs(collection(db, 'categories')),
      ]);

      if (!prodSnap.empty) {
        const products = prodSnap.docs
          .map((d) => ({ docId: d.id, ...d.data() }))
          .sort((a, b) => (a.sortOrder ?? 9999) - (b.sortOrder ?? 9999));

        const categories = catSnap.empty
          ? deriveCategories(products)
          : catSnap.docs
              .map((d) => ({ slug: d.id, ...d.data() }))
              .sort((a, b) => (b.productCount || 0) - (a.productCount || 0));

        return { products, categories, source: 'firestore' };
      }
    } catch (err) {
      console.info('[KIZLAB Catalog] Falling back to static catalog snapshot:', err.message);
    }

    const res = await fetch('/kizlab-catalog.json');
    if (!res.ok) {
      return { products: [], categories: [], source: 'empty' };
    }
    const data = await res.json();
    const products = Array.isArray(data.products) ? data.products : [];
    const categories = Array.isArray(data.categories) ? data.categories : deriveCategories(products);
    return { products, categories, source: 'snapshot' };
  })();

  return catalogPromise;
}

function deriveCategories(products) {
  const map = new Map();
  for (const p of products) {
    const slug = p.categorySlug || String(p.category || 'other').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    if (!map.has(slug)) {
      map.set(slug, {
        slug,
        name: p.category || 'Laboratory Equipment',
        discipline: p.discipline || 'lab-infrastructure',
        disciplineLabel: p.disciplineLabel || 'Lab Infrastructure & Water Systems',
        productCount: 0,
      });
    }
    map.get(slug).productCount++;
  }
  return [...map.values()].sort((a, b) => b.productCount - a.productCount);
}
