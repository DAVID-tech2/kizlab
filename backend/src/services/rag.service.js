import { getFirestoreDb, isAdminSdkReady } from '../config/firebase.js';

const CACHE_TTL_MS = 5 * 60 * 1000;

const BASELINE_KB = [
  {
    id: 'kizlab-overview',
    title: 'About KIZLAB & Leadership',
    topic: 'company',
    content:
      'KIZLAB (Biomedical Equipment, Chemicals & Gadgets) was founded in 2026 by Chief Executive Officer Mr. Kizza Isma Kinyiri. Headquartered on Gabula Road, Jinja City, Uganda, KIZLAB equips hospitals, diagnostic laboratories, universities, research centers, and humanitarian health programs across Uganda, and coordinates direct cross-border institutional supply to the Democratic Republic of the Congo (DRC) and South Sudan.',
    regions: ['Uganda', 'DRC', 'South Sudan'],
    tags: ['about', 'kizlab', 'company', 'ceo', 'kizza', 'isma', 'kinyiri', '2026', 'jinja', 'gabula', 'uganda'],
  },
  {
    id: 'kizlab-contact',
    title: 'KIZLAB Contact Channels & Quotations',
    topic: 'contact',
    content:
      'Reach KIZLAB directly: Phone +256 772 250 012 (0772250012), WhatsApp +256 752 195 921 (https://wa.me/256752195921), Email info@kizlabug.com, Address: Gabula Road, Jinja City, Uganda. Institutional buyers can request formal quotations directly on https://kizlab.web.app without creating an account.',
    regions: ['Uganda', 'DRC', 'South Sudan'],
    tags: ['contact', 'phone', 'whatsapp', 'email', 'quote', 'quotation', 'price', 'address', 'location', 'jinja', 'gabula'],
  },
  {
    id: 'kizlab-alliance',
    title: 'Netumed Türkiye Direct Supply Alliance',
    topic: 'alliance',
    content:
      'KIZLAB maintains a direct strategic supply and manufacturing partnership with Netumed (Türkiye — Türkiye Desk: +90 533 376 75 43, www.netumed.com), connecting Uganda directly with European CE and ISO 13485 certified medical manufacturing centers in Türkiye and Europe for rapid factory air-freight, genuine OEM spare parts, and tier-3 engineering support.',
    regions: ['Uganda', 'DRC', 'South Sudan', 'Türkiye'],
    tags: ['netumed', 'turkey', 'türkiye', 'alliance', 'partner', 'oem', 'iso', 'ce', 'sourcing'],
  },
  {
    id: 'kizlab-engineering',
    title: 'Biomedical Lifecycle Services',
    topic: 'services',
    content:
      'KIZLAB delivers end-to-end biomedical support from our Jinja City, Uganda headquarters: technical sizing and turnkey laboratory design, direct OEM sourcing & customs clearance, cross-border cold-chain & heavy-equipment delivery, on-site installation and IQ/OQ/PQ calibration, operator training, preventive maintenance contracts (PMCs), and genuine spare parts.',
    regions: ['Uganda', 'DRC', 'South Sudan'],
    tags: ['service', 'engineering', 'installation', 'calibration', 'maintenance', 'training', 'turnkey', 'warranty'],
  },
  {
    id: 'kizlab-regions',
    title: 'Uganda Headquarters (Jinja City) & Cross-Border Supply',
    topic: 'regions',
    content:
      'KIZLAB’s headquarters is located on Gabula Road, Jinja City, Uganda, providing nationwide delivery and biomedical workshop support across Uganda. KIZLAB does not operate physical branches in DRC or South Sudan; instead, we fulfill direct cross-border institutional supply orders from Jinja City, Uganda to the Democratic Republic of the Congo (Goma, Bukavu, Lubumbashi, Kinshasa) and South Sudan (Juba and regional health facilities). We source European and Turkish certified systems directly from Türkiye via our partnership with Netumed.',
    regions: ['Uganda', 'DRC', 'South Sudan'],
    tags: ['uganda', 'jinja', 'drc', 'congo', 'goma', 'kinshasa', 'south sudan', 'juba', 'delivery', 'shipping', 'branch', 'turkey'],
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
    db.collection('products').limit(1600).get(),
    db.collection('categories').limit(100).get(),
  ]);

  const knowledgeBase = kbSnap.empty
    ? BASELINE_KB
    : [
        ...BASELINE_KB,
        ...kbSnap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((doc) => !BASELINE_KB.some((b) => b.id === doc.id)),
      ];

  const products = prodSnap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .filter((p) => p.isActive !== false)
    .map((p) => ({
      id: p.id,
      name: p.name || '',
      model: p.model || '',
      category: p.category || '',
      discipline: p.discipline || '',
      summary: p.summary || p.description || '',
      highlights: Array.isArray(p.highlights) ? p.highlights.slice(0, 4) : [],
      regions: Array.isArray(p.regions) ? p.regions : ['Uganda', 'DRC', 'South Sudan'],
      inStock: p.inStock !== false,
      specs: p.datasheet?.specs?.slice(0, 5) || [],
    }));

  const categories = catSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  return { knowledgeBase, products, categories };
}

export async function warmRagCache() {
  try {
    if (isAdminSdkReady()) {
      const fresh = await fetchFromFirestoreAdmin();
      if (fresh.products.length > 0) {
        cache = { fetchedAt: Date.now(), ...fresh };
        console.log(`[RAG] Warmed cache with ${fresh.products.length} products & ${fresh.knowledgeBase.length} KB entries.`);
      }
    }
  } catch (err) {
    console.warn('[RAG] Warm-up warning:', err.message);
  }
}

async function ensureCache() {
  if (Date.now() - cache.fetchedAt < CACHE_TTL_MS && cache.products.length > 0) {
    return cache;
  }

  try {
    if (isAdminSdkReady()) {
      const fresh = await fetchFromFirestoreAdmin();
      if (fresh.products.length > 0) {
        cache = { fetchedAt: Date.now(), ...fresh };
        return cache;
      }
    }
  } catch (err) {
    console.warn('[RAG] Firestore fetch warning (keeping baseline KB):', err.message);
  }
  return cache;
}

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
    .slice(0, 5)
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

  const kbBlock = rankedKb.map((k) => `### ${k.title}\n${k.content}`).join('\n\n');

  const productBlock = rankedProducts.length
    ? rankedProducts
        .map((p) => {
          const specsText = p.specs?.length
            ? ` | Key Specs: ${p.specs.map((s) => `${s.label}: ${s.val}`).join('; ')}`
            : '';
          return `- **${p.name}**${p.model ? ` (Model: ${p.model})` : ''} | Category: ${p.category} (${p.discipline}) | Summary: ${p.summary.slice(0, 240)}${specsText}`;
        })
        .join('\n')
    : 'No exact SKU matched; recommend browsing KIZLAB’s 2,000+ certified systems or contacting our Jinja City team.';

  return {
    contextText: `## KIZLAB COMPANY & REGIONAL KNOWLEDGE\n${kbBlock}\n\n## MATCHING KIZLAB CATALOGUE ITEMS (${data.products.length} indexed)\n${productBlock}`,
    matchedProducts: rankedProducts.map((p) => ({
      id: p.id,
      name: p.name,
      model: p.model,
      category: p.category,
      summary: p.summary,
    })),
    kbEntries: rankedKb,
  };
}
