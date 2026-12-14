import { getFirestoreDb, isAdminSdkReady } from '../config/firebase.js';

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

const BASELINE_KB = [
  {
    id: 'kizlab-overview',
    title: 'About KIZLAB',
    topic: 'company',
    content:
      'KIZLAB (Biomedical Equipment, Chemicals & Gadgets) is a specialized medical equipment, laboratory solutions, and biomedical lifecycle engineering company headquartered in Uganda, serving hospitals, diagnostic laboratories, research institutes, universities, and humanitarian health programs across Uganda, the Democratic Republic of the Congo (DRC), and South Sudan.',
    regions: ['Uganda', 'DRC', 'South Sudan'],
    tags: ['about', 'kizlab', 'company', 'uganda', 'drc', 'south sudan', 'biomedical'],
  },
  {
    id: 'kizlab-contact',
    title: 'KIZLAB Contact Channels & Quotations',
    topic: 'contact',
    content:
      'Reach KIZLAB directly by phone at 0772250012, via WhatsApp at +256 752 195 921 (https://wa.me/256752195921), or by email at info@kizlabug.com. Institutional buyers and clinics can request formal quotations directly through the KIZLAB website without needing an account.',
    regions: ['Uganda', 'DRC', 'South Sudan'],
    tags: ['contact', 'phone', 'whatsapp', 'email', 'quote', 'quotation', 'price'],
  },
  {
    id: 'kizlab-engineering',
    title: 'Biomedical Lifecycle Engineering Services',
    topic: 'services',
    content:
      'KIZLAB delivers full biomedical lifecycle engineering: technical sizing and turnkey laboratory design, international procurement & customs clearance, cross-border cold-chain & heavy-equipment logistics into Uganda, DRC, and South Sudan, on-site installation and IQ/OQ/PQ calibration, clinician & technician training, preventive maintenance contracts (PMCs), and genuine spare parts supply.',
    regions: ['Uganda', 'DRC', 'South Sudan'],
    tags: ['service', 'engineering', 'installation', 'calibration', 'maintenance', 'training', 'turnkey'],
  },
  {
    id: 'kizlab-regions',
    title: 'Uganda Headquarters & Cross-Border Supply (DRC & South Sudan)',
    topic: 'regions',
    content:
      'KIZLAB has its sole main branch and headquarters in Uganda (Kampala), with nationwide hospital & laboratory delivery and biomedical support across Uganda. KIZLAB does not have physical branches in DRC or South Sudan; instead, we coordinate direct cross-border institutional supply, export logistics, and delivery from our Uganda headquarters to clients in the Democratic Republic of the Congo (Goma, Bukavu, Lubumbashi, Kinshasa) and South Sudan (Juba and regional facilities via the Nimule corridor).',
    regions: ['Uganda', 'DRC', 'South Sudan'],
    tags: ['uganda', 'kampala', 'drc', 'congo', 'goma', 'kinshasa', 'south sudan', 'juba', 'delivery', 'shipping', 'branch'],
  },
];

let cache = {
  fetchedAt: 0,
  knowledgeBase: BASELINE_KB,
  products: [],
  categories: [],
};

export function invalidateRagCache() {
  cache.fetchedAt = 0;
}

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\u00c0-\u024f\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2);
}

function scoreText(queryTokens, haystack) {
  if (!queryTokens.length || !haystack) return 0;
  const lower = haystack.toLowerCase();
  let score = 0;
  for (const tok of queryTokens) {
    if (lower.includes(tok)) {
      score += tok.length >= 4 ? 3 : 1;
    }
  }
  return score;
}

async function fetchFromFirestoreAdmin() {
  const db = getFirestoreDb();
  const [kbSnap, prodSnap, catSnap] = await Promise.all([
    db.collection('knowledge_base').limit(100).get(),
    db.collection('products').where('isActive', '==', true).limit(1600).get(),
    db.collection('categories').limit(100).get(),
  ]);

  const knowledgeBase = kbSnap.empty
    ? BASELINE_KB
    : kbSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

  const products = prodSnap.docs.map((d) => {
    const p = d.data();
    return {
      id: d.id,
      name: p.name || '',
      model: p.model || '',
      category: p.category || '',
      discipline: p.discipline || '',
      summary: p.summary || p.description || '',
      highlights: Array.isArray(p.highlights) ? p.highlights.slice(0, 4) : [],
      regions: Array.isArray(p.regions) ? p.regions : ['Uganda', 'DRC', 'South Sudan'],
      inStock: p.inStock !== false,
      specs: p.datasheet?.specs?.slice(0, 5) || [],
    };
  });

  const categories = catSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  return { knowledgeBase, products, categories };
}

async function fetchProductsViaPublicRest() {
  const projectId = process.env.FIREBASE_PROJECT_ID || 'kizlab';
  const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/products?pageSize=200`;
  const res = await fetch(url);
  if (!res.ok) return [];
  const data = await res.json();
  if (!Array.isArray(data.documents)) return [];
  return data.documents.map((doc) => {
    const f = doc.fields || {};
    const str = (k) => f[k]?.stringValue || '';
    return {
      id: doc.name.split('/').pop(),
      name: str('name'),
      model: str('model'),
      category: str('category'),
      discipline: str('discipline'),
      summary: str('summary') || str('description'),
      highlights: (f.highlights?.arrayValue?.values || []).map((v) => v.stringValue).filter(Boolean).slice(0, 4),
      regions: ['Uganda', 'DRC', 'South Sudan'],
      inStock: f.inStock?.booleanValue !== false,
      specs: [],
    };
  });
}

async function ensureCache() {
  if (Date.now() - cache.fetchedAt < CACHE_TTL_MS && cache.fetchedAt > 0) {
    return cache;
  }

  try {
    if (isAdminSdkReady()) {
      const fresh = await fetchFromFirestoreAdmin();
      cache = { fetchedAt: Date.now(), ...fresh };
      return cache;
    }
    const products = await fetchProductsViaPublicRest();
    cache = {
      fetchedAt: Date.now(),
      knowledgeBase: BASELINE_KB,
      products,
      categories: [],
    };
  } catch (err) {
    console.warn('[RAG] Falling back to baseline knowledge:', err.message);
    cache.fetchedAt = Date.now();
  }
  return cache;
}

/**
 * Retrieves top-matching KIZLAB knowledge base entries and products for a user query.
 */
export async function retrieveRagContext(query) {
  const data = await ensureCache();
  const tokens = tokenize(query);

  const rankedKb = data.knowledgeBase
    .map((entry) => ({
      entry,
      score:
        scoreText(tokens, `${entry.title} ${entry.topic} ${entry.content} ${(entry.tags || []).join(' ')}`) +
        (entry.topic === 'company' || entry.topic === 'contact' ? 1 : 0),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((x) => x.entry);

  const rankedProducts = data.products
    .map((p) => ({
      p,
      score:
        scoreText(tokens, `${p.name} ${p.model}`) * 2 +
        scoreText(tokens, `${p.category} ${p.discipline} ${p.summary} ${(p.highlights || []).join(' ')}`),
    }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map((x) => x.p);

  const kbBlock = rankedKb
    .map((k) => `### ${k.title}\n${k.content}`)
    .join('\n\n');

  const productBlock = rankedProducts.length
    ? rankedProducts
        .map((p) => {
          const specsText = p.specs?.length
            ? ` | Key Specs: ${p.specs.map((s) => `${s.label}: ${s.val}`).join('; ')}`
            : '';
          return `- **${p.name}**${p.model ? ` (Model: ${p.model})` : ''} | Category: ${p.category} (${p.discipline}) | Regions: ${(p.regions || []).join(', ')} | Summary: ${p.summary.slice(0, 260)}${specsText}`;
        })
        .join('\n')
    : 'No exact product SKU matched the query; offer to help narrow down by clinical discipline or connect the buyer with KIZLAB biomedical engineers.';

  return {
    contextText: `## KIZLAB COMPANY & REGIONAL KNOWLEDGE\n${kbBlock}\n\n## MATCHING KIZLAB CATALOGUE ITEMS (${data.products.length} total items indexed)\n${productBlock}`,
    matchedProducts: rankedProducts.map((p) => ({
      id: p.id,
      name: p.name,
      model: p.model,
      category: p.category,
    })),
    kbCount: rankedKb.length,
  };
}
