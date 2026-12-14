import fs from 'node:fs';
import path from 'node:path';
import { getFirestoreDb, isAdminSdkReady } from '../config/firebase.js';

const CACHE_TTL_MS = 10 * 60 * 1000;

const BASELINE_KB = [
  {
    id: 'kizlab-overview',
    title: 'About KIZLAB & Leadership',
    topic: 'company',
    content:
      'KIZLAB (Biomedical Equipment, Chemicals & Gadgets) was founded in 2026 by Chief Executive Officer Mr. Kizza Isma Kinyiri. Headquartered on Gabula Road, Jinja City, Uganda, KIZLAB equips hospitals, diagnostic laboratories, universities, research centers, and humanitarian health programs across Uganda, and coordinates direct cross-border institutional supply to the Democratic Republic of the Congo (DRC) and South Sudan.',
    tags: ['about', 'kizlab', 'company', 'ceo', 'kizza', 'isma', 'kinyiri', '2026', 'jinja', 'gabula', 'uganda'],
  },
  {
    id: 'kizlab-contact',
    title: 'KIZLAB Contact Channels & Quotations',
    topic: 'contact',
    content:
      'Phone: +256 772 250 012 (0772250012), WhatsApp: +256 752 195 921 (https://wa.me/256752195921), Email: info@kizlabug.com, Address: Gabula Road, Jinja City, Uganda. Visitors can request quotations directly on https://kizlab.web.app without creating an account.',
    tags: ['contact', 'phone', 'whatsapp', 'email', 'quote', 'quotation', 'price', 'address', 'location', 'jinja', 'gabula'],
  },
  {
    id: 'kizlab-alliance',
    title: 'Netumed Türkiye Direct Supply Alliance',
    topic: 'alliance',
    content:
      'KIZLAB maintains a direct strategic supply and manufacturing partnership with Netumed (Türkiye — Türkiye Desk: +90 533 376 75 43, www.netumed.com), connecting Uganda directly with European CE and ISO 13485 certified medical manufacturing centers in Türkiye and Europe for factory air-freight, genuine OEM spare parts, and tier-3 engineering support.',
    tags: ['netumed', 'turkey', 'türkiye', 'alliance', 'partner', 'oem', 'iso', 'ce', 'sourcing'],
  },
  {
    id: 'kizlab-regions',
    title: 'Uganda Headquarters (Jinja City) & Supply Coverage',
    topic: 'regions',
    content:
      'KIZLAB’s headquarters is on Gabula Road, Jinja City, Uganda, providing nationwide delivery and biomedical support across Uganda. KIZLAB does not have physical branches in DRC or South Sudan; we fulfill direct cross-border institutional supply orders from Jinja City, Uganda to DRC (Goma, Bukavu, Lubumbashi, Kinshasa) and South Sudan (Juba and regional facilities). We source certified European & Turkish equipment directly from Türkiye via Netumed.',
    tags: ['uganda', 'jinja', 'drc', 'congo', 'goma', 'kinshasa', 'south sudan', 'juba', 'delivery', 'shipping', 'branch', 'turkey'],
  },
];

// Load fast 500KB in-memory catalog index immediately on startup (2ms lookups, 0 Firestore lag)
let LOCAL_PRODUCTS = [];
try {
  const indexPath = path.resolve(import.meta.dirname, '../data/catalog-index.json');
  if (fs.existsSync(indexPath)) {
    LOCAL_PRODUCTS = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
    console.log(`[RAG] Loaded ${LOCAL_PRODUCTS.length} products into fast in-memory index.`);
  }
} catch (err) {
  console.warn('[RAG] Could not load catalog-index.json:', err.message);
}

let kbCache = {
  fetchedAt: 0,
  entries: BASELINE_KB,
};

export function invalidateRagCache() {
  kbCache.fetchedAt = 0;
}

const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'you', 'your', 'that', 'this', 'are', 'have', 'what',
  'how', 'can', 'does', 'from', 'about', 'hello', 'hey', 'good', 'morning', 'afternoon',
  'please', 'help', 'tell', 'want', 'need', 'between', 'difference',
]);

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\u00c0-\u024f\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w));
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

let kbRefreshing = false;

function refreshKbInBackground() {
  if (kbRefreshing || !isAdminSdkReady()) return;
  if (Date.now() - kbCache.fetchedAt < CACHE_TTL_MS && kbCache.fetchedAt > 0) return;

  kbRefreshing = true;
  const db = getFirestoreDb();
  Promise.race([
    db.collection('knowledge_base').limit(50).get(),
    new Promise((_, reject) => setTimeout(() => reject(new Error('KB timeout')), 2500)),
  ])
    .then((snap) => {
      if (snap && !snap.empty) {
        const extra = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((doc) => !BASELINE_KB.some((b) => b.id === doc.id));
        kbCache = { fetchedAt: Date.now(), entries: [...BASELINE_KB, ...extra] };
      } else {
        kbCache.fetchedAt = Date.now();
      }
    })
    .catch((err) => {
      console.warn('[RAG] Background KB sync skipped:', err.message);
      kbCache.fetchedAt = Date.now();
    })
    .finally(() => {
      kbRefreshing = false;
    });
}

export async function warmRagCache() {
  refreshKbInBackground();
}

export async function retrieveRagContext(query) {
  // Never block chat on Firestore gRPC — serve in-memory KB & 1,494-product index in <2ms!
  refreshKbInBackground();
  const kbEntries = kbCache.entries;
  const tokens = tokenize(query);

  const rankedProducts = tokens.length
    ? LOCAL_PRODUCTS.map((p) => ({
        p,
        score:
          scoreText(tokens, `${p.name} ${p.model}`) * 2 +
          scoreText(tokens, `${p.category} ${p.discipline} ${p.summary}`),
      }))
        .filter((x) => x.score >= 3)
        .sort((a, b) => b.score - a.score)
        .slice(0, 5)
        .map((x) => x.p)
    : [];

  const kbBlock = kbEntries.map((k) => `- ${k.title}: ${k.content}`).join('\n');
  const productBlock = rankedProducts.length
    ? rankedProducts
        .map((p) => `- ${p.name}${p.model ? ` (Model: ${p.model})` : ''} | Category: ${p.category} | ${p.summary}`)
        .join('\n')
    : 'No specific catalog SKU matched this message.';

  return {
    contextText: `KIZLAB FACTS:\n${kbBlock}\n\nRELEVANT KIZLAB CATALOG ITEMS:\n${productBlock}`,
    matchedProducts: rankedProducts.map((p) => ({
      id: p.id,
      name: p.name,
      model: p.model,
      category: p.category,
    })),
    kbEntries,
  };
}
