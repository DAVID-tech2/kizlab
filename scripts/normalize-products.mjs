import fs from 'node:fs';
import path from 'node:path';

const SOURCE_DIR = 'C:/Users/MUHWANA DAVID/.gemini/antigravity/scratch/baobamedical-products';
const SOURCE_JSON = path.join(SOURCE_DIR, 'products.json');
const OUT_NORMALIZED = path.join(import.meta.dirname, 'normalized-products.json');
const OUT_CATEGORIES = path.join(import.meta.dirname, 'categories.json');

const CATEGORY_TO_DISCIPLINE = {
  'Laboratory Ventilation': 'biosafety-clean-air',
  'Clean Room Project': 'biosafety-clean-air',
  'Environment Monitor': 'biosafety-clean-air',

  'Autoclaves & Sterilizers': 'sterilization-cold-chain',
  'Cold Storage Products': 'sterilization-cold-chain',
  'Blood Bank Equipment': 'sterilization-cold-chain',
  'Freeze Dryer': 'sterilization-cold-chain',
  'Ice Maker': 'sterilization-cold-chain',
  'Washer Disinfector and Cleaners': 'sterilization-cold-chain',

  'Clinical Analyzers and Reagents': 'diagnostics-pathology',
  'Laboratory Diagnostics': 'diagnostics-pathology',
  'Histology and Cytology': 'diagnostics-pathology',
  'Microscopes': 'diagnostics-pathology',
  'Elisa Reader and Washer': 'diagnostics-pathology',

  'PH And Electrochemistry': 'analytical-chemistry',
  'Spectrophotometer and Colorimeter': 'analytical-chemistry',
  'Physical Measurement': 'analytical-chemistry',
  'Chromatography Systems': 'analytical-chemistry',
  'Organic Element Analysis and Pretreatment': 'analytical-chemistry',
  'Balances and Scales': 'analytical-chemistry',
  'Seal Integrity Testing': 'analytical-chemistry',
  'Food Security Testing': 'analytical-chemistry',
  'Pharmaceutical Equipment': 'analytical-chemistry',

  'PCR Analyzer and Pretreatment': 'molecular-microbiology',
  'Electrophoresis': 'molecular-microbiology',
  'Microbiological Equipment': 'molecular-microbiology',
  'Incubators': 'molecular-microbiology',

  'Centrifuges': 'sample-prep-thermal',
  'Ovens and Furnaces': 'sample-prep-thermal',
  'Water Bath': 'sample-prep-thermal',
  'Mixer and Shaker': 'sample-prep-thermal',
  'Hotplates and Stirrers': 'sample-prep-thermal',
  'Evaporators and Chillers': 'sample-prep-thermal',
  'Concentrator': 'sample-prep-thermal',
  'Laboratory Sample Preparation': 'sample-prep-thermal',
  'Lab Mills and Vibrating Sieve': 'sample-prep-thermal',
  'Environmental Test Chambers': 'sample-prep-thermal',

  'Medical Device': 'surgical-clinical-care',
  'Minimally Invasive Surgery': 'surgical-clinical-care',
  'Orthopedics': 'surgical-clinical-care',
  'Cardiology': 'surgical-clinical-care',
  'Renal Care': 'surgical-clinical-care',
  'Dental Clinical': 'surgical-clinical-care',
  'Hospital Infrastructure': 'surgical-clinical-care',

  'Water Purification': 'lab-infrastructure',
  'Lab Furniture': 'lab-infrastructure',
  'Pumps': 'lab-infrastructure',
  'Pipettes and Dispensers': 'lab-infrastructure',
  'Filtration Apparatus & Consumable': 'lab-infrastructure',
  'Agricultural Lab Solution': 'lab-infrastructure',
  'Animal Supplies': 'lab-infrastructure',
  'Laboratory Equipment': 'lab-infrastructure',
};

const DISCIPLINE_LABELS = {
  'biosafety-clean-air': 'Biosafety & Clean Air',
  'sterilization-cold-chain': 'Sterilization & Cold Chain',
  'diagnostics-pathology': 'Clinical Diagnostics & Pathology',
  'analytical-chemistry': 'Analytical & Electrochemistry',
  'molecular-microbiology': 'Molecular, PCR & Microbiology',
  'sample-prep-thermal': 'Sample Prep & Thermal Systems',
  'surgical-clinical-care': 'Surgical & Clinical Care',
  'lab-infrastructure': 'Lab Infrastructure & Water Systems',
};

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90) || 'item';
}

function cleanText(text) {
  return String(text || '')
    .replace(/\bBAOBA\s+MEDICAL(\s+LTD)?\b/gi, 'KIZLAB')
    .replace(/\bRwanda\b/gi, 'Uganda, DRC & South Sudan')
    .replace(/\bKigali\b/gi, 'Kampala')
    .replace(/\s+/g, ' ')
    .trim();
}

const raw = JSON.parse(fs.readFileSync(SOURCE_JSON, 'utf8'));
const seenIds = new Set();
const normalized = [];
const categoryMap = new Map();
const issues = [];

for (let i = 0; i < raw.length; i++) {
  const p = raw[i];
  const baseSlug = slugify(p.slug || p.name);
  let docId = `${p.id}-${baseSlug}`;
  if (seenIds.has(docId)) docId = `${p.id}-${baseSlug}-${i}`;
  seenIds.add(docId);

  const category = (p.category || 'Laboratory Equipment').trim();
  const disciplineId = CATEGORY_TO_DISCIPLINE[category] || 'lab-infrastructure';
  const disciplineLabel = DISCIPLINE_LABELS[disciplineId];

  const localRel = p.local_image || null;
  const localAbs = localRel ? path.join(SOURCE_DIR, localRel) : null;
  const hasValidLocalImage = Boolean(localAbs && fs.existsSync(localAbs) && fs.statSync(localAbs).size > 100);

  if (!hasValidLocalImage) {
    issues.push({ id: p.id, docId, name: p.name, reason: 'Missing local image file (fallback will be used)' });
  }

  const description = cleanText(p.description || p.name);
  const summary = description.length > 210 ? description.slice(0, 207) + '...' : description;
  const highlights = Array.isArray(p.highlights)
    ? [...new Set(p.highlights.map(cleanText).filter(Boolean))].slice(0, 8)
    : [];

  const datasheet = p.datasheet?.specs?.length
    ? {
        key: p.datasheet.key || p.specs_key || '',
        title: cleanText(p.datasheet.title || p.name),
        model: cleanText(p.datasheet.model || p.model || ''),
        specs: p.datasheet.specs.map((s) => ({
          label: cleanText(s.label),
          val: cleanText(s.val),
        })),
      }
    : null;

  const record = {
    docId,
    legacyId: p.id,
    slug: baseSlug,
    name: cleanText(p.name),
    model: cleanText(p.model || ''),
    category,
    categorySlug: slugify(category),
    discipline: disciplineId,
    disciplineLabel,
    summary,
    description,
    highlights,
    datasheet,
    regions: ['Uganda', 'DRC', 'South Sudan'],
    regionalAvailabilityNote: 'Available for institutional supply, customs clearance, installation & preventive maintenance across Uganda, DRC, and South Sudan.',
    inStock: p.in_stock !== 0 && p.in_stock !== false,
    isFeatured: Boolean(p.is_featured),
    isActive: p.is_active !== false,
    sortOrder: typeof p.sort_order === 'number' ? p.sort_order : i,
    store: 'KIZLAB',
    localImagePath: hasValidLocalImage ? localAbs : null,
    imageUrl: null,
    imagekitFileId: null,
  };

  normalized.push(record);

  if (!categoryMap.has(record.categorySlug)) {
    categoryMap.set(record.categorySlug, {
      slug: record.categorySlug,
      name: category,
      discipline: disciplineId,
      disciplineLabel,
      productCount: 0,
    });
  }
  categoryMap.get(record.categorySlug).productCount++;
}

const categories = [...categoryMap.values()].sort((a, b) => b.productCount - a.productCount);

fs.writeFileSync(OUT_NORMALIZED, JSON.stringify(normalized, null, 2), 'utf8');
fs.writeFileSync(OUT_CATEGORIES, JSON.stringify(categories, null, 2), 'utf8');

console.log(`Normalized ${normalized.length} KIZLAB products across ${categories.length} categories & 8 disciplines.`);
console.log(`Valid local images: ${normalized.filter((x) => x.localImagePath).length}/${normalized.length}`);
console.log(`Missing images flagged (${issues.length}):`, issues);
