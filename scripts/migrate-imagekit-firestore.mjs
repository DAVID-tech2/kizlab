import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import ImageKit from 'imagekit';
import admin from 'firebase-admin';

const NORMALIZED_PATH = path.join(import.meta.dirname, 'normalized-products.json');
const CATEGORIES_PATH = path.join(import.meta.dirname, 'categories.json');
const MANIFEST_PATH = path.join(import.meta.dirname, 'upload-manifest.json');
const CATALOG_EXPORT_PATH = path.resolve(import.meta.dirname, '../frontend/public/kizlab-catalog.json');

// Load backend/.env if scripts/.env doesn't exist
const backendEnv = path.resolve(import.meta.dirname, '../backend/.env');
if (fs.existsSync(backendEnv)) {
  const dotenv = await import('dotenv');
  dotenv.config({ path: backendEnv });
}

const CONCURRENCY = Number(process.env.UPLOAD_CONCURRENCY || 10);
const SKIP_FIRESTORE = process.argv.includes('--imagekit-only');
const SKIP_IMAGEKIT = process.argv.includes('--firestore-only');

const INITIAL_KB = [
  {
    id: 'kizlab-profile',
    title: 'KIZLAB Company Profile',
    topic: 'company',
    content:
      'KIZLAB (Biomedical Equipment, Chemicals & Gadgets) is an East & Central African medical technology and biomedical lifecycle engineering company. We equip national referral hospitals, private diagnostic centers, university laboratories, industrial QA labs, and humanitarian health missions across Uganda, the Democratic Republic of the Congo (DRC), and South Sudan.',
    regions: ['Uganda', 'DRC', 'South Sudan'],
    tags: ['kizlab', 'company', 'about', 'biomedical', 'equipment', 'chemicals', 'gadgets'],
  },
  {
    id: 'kizlab-contact-channels',
    title: 'Direct Contact & Quotation Channels',
    topic: 'contact',
    content:
      'Contact KIZLAB directly: Phone 0772250012, WhatsApp +256 752 195 921 (https://wa.me/256752195921), Email info@kizlabug.com. Visitors and institutional procurement teams can browse the full catalog and submit formal quotation requests without creating an account.',
    regions: ['Uganda', 'DRC', 'South Sudan'],
    tags: ['contact', 'phone', 'whatsapp', 'email', 'quotation', 'quote', 'price'],
  },
  {
    id: 'kizlab-lifecycle-engineering',
    title: 'Biomedical Lifecycle Engineering Services',
    topic: 'services',
    content:
      'KIZLAB provides end-to-end biomedical lifecycle engineering: (1) Technical specification & turnkey lab sizing, (2) International OEM procurement & customs clearance, (3) Cross-border cold-chain & heavy-equipment logistics across Uganda, DRC, and South Sudan, (4) On-site installation, IQ/OQ/PQ commissioning & calibration, and (5) Preventive Maintenance Contracts (PMCs), operator training, and genuine spare parts.',
    regions: ['Uganda', 'DRC', 'South Sudan'],
    tags: ['engineering', 'installation', 'calibration', 'maintenance', 'training', 'turnkey', 'warranty'],
  },
  {
    id: 'kizlab-regional-operations',
    title: 'Regional Supply: Uganda, DRC & South Sudan',
    topic: 'regions',
    content:
      'Uganda: Headquartered in Kampala with nationwide hospital and laboratory delivery, biomedical field engineers, and rapid spare-part dispatch. Democratic Republic of the Congo (DRC): French & English technical support, cross-border logistics into Goma, Bukavu, Lubumbashi, and Kinshasa. South Sudan: Dedicated institutional and NGO clinical supply into Juba and regional states via the Nimule corridor.',
    regions: ['Uganda', 'DRC', 'South Sudan'],
    tags: ['uganda', 'kampala', 'drc', 'congo', 'goma', 'kinshasa', 'south sudan', 'juba', 'logistics'],
  },
  {
    id: 'kizlab-compliance-warranty',
    title: 'Quality Standards, Certifications & Warranty',
    topic: 'compliance',
    content:
      'All clinical and laboratory instruments supplied by KIZLAB meet international regulatory standards including CE Marking, ISO 13485, and EN/NSF biosafety certifications where applicable. Every instrument ships with manufacturer warranty backed by KIZLAB local biomedical engineering support.',
    regions: ['Uganda', 'DRC', 'South Sudan'],
    tags: ['iso', 'ce', 'certification', 'quality', 'warranty', 'standards'],
  },
];

function loadManifest() {
  if (fs.existsSync(MANIFEST_PATH)) {
    return JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  }
  return {};
}

function saveManifest(manifest) {
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2), 'utf8');
}

async function uploadToImageKit(products) {
  const ik = new ImageKit({
    publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
    urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT,
  });

  const manifest = loadManifest();
  let uploaded = 0;
  let skipped = 0;
  let failed = 0;
  let processed = 0;
  let nextIdx = 0;

  async function worker() {
    while (true) {
      const idx = nextIdx++;
      if (idx >= products.length) break;
      const p = products[idx];

      if (!p.localImagePath || !fs.existsSync(p.localImagePath)) {
        processed++;
        continue;
      }

      if (manifest[p.docId]?.url) {
        p.imageUrl = manifest[p.docId].url;
        p.imagekitFileId = manifest[p.docId].fileId;
        skipped++;
        processed++;
        continue;
      }

      const ext = path.extname(p.localImagePath) || '.jpg';
      const fileName = `${p.docId}${ext}`;
      let ok = false;
      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          const buf = fs.readFileSync(p.localImagePath);
          const res = await ik.upload({
            file: buf,
            fileName,
            folder: '/kizlab/products',
            useUniqueFileName: false,
            overwriteFile: true,
          });
          manifest[p.docId] = { url: res.url, fileId: res.fileId };
          p.imageUrl = res.url;
          p.imagekitFileId = res.fileId;
          uploaded++;
          ok = true;
          break;
        } catch (err) {
          if (attempt === 3) {
            failed++;
            console.warn(`  [FAIL] ${p.docId}: ${err.message}`);
          } else {
            await new Promise((r) => setTimeout(r, 800 * attempt));
          }
        }
      }

      processed++;
      if (processed % 50 === 0 || processed === products.length) {
        saveManifest(manifest);
        console.log(`  ImageKit progress: ${processed}/${products.length} (uploaded=${uploaded}, cached=${skipped}, failed=${failed})`);
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
  saveManifest(manifest);
  console.log(`ImageKit migration finished: uploaded=${uploaded}, cached=${skipped}, failed=${failed}`);
}

async function seedFirestore(products, categories) {
  const rawJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  const projectId = process.env.FIREBASE_PROJECT_ID || 'kizlab';

  if (rawJson && rawJson.trim().startsWith('{')) {
    admin.initializeApp({
      credential: admin.credential.cert(JSON.parse(rawJson)),
      projectId,
    });
  } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS && fs.existsSync(process.env.GOOGLE_APPLICATION_CREDENTIALS)) {
    admin.initializeApp({
      credential: admin.credential.applicationDefault(),
      projectId,
    });
  } else {
    console.warn('\n[Firestore Seed Skipped] Set FIREBASE_SERVICE_ACCOUNT_JSON or GOOGLE_APPLICATION_CREDENTIALS to seed Firestore via Admin SDK.');
    return false;
  }

  const db = admin.firestore();
  const now = admin.firestore.FieldValue.serverTimestamp();

  console.log(`Seeding ${categories.length} categories into Firestore...`);
  {
    const batch = db.batch();
    for (const c of categories) {
      batch.set(db.collection('categories').doc(c.slug), { ...c, updatedAt: now }, { merge: true });
    }
    await batch.commit();
  }

  console.log(`Seeding ${INITIAL_KB.length} RAG knowledge_base entries into Firestore...`);
  {
    const batch = db.batch();
    for (const kb of INITIAL_KB) {
      batch.set(db.collection('knowledge_base').doc(kb.id), { ...kb, updatedAt: now }, { merge: true });
    }
    await batch.commit();
  }

  console.log(`Seeding ${products.length} products into Firestore in batches of 400...`);
  for (let i = 0; i < products.length; i += 400) {
    const chunk = products.slice(i, i + 400);
    const batch = db.batch();
    for (const p of chunk) {
      const { localImagePath, ...cleanDoc } = p;
      batch.set(
        db.collection('products').doc(p.docId),
        { ...cleanDoc, updatedAt: now },
        { merge: true }
      );
    }
    await batch.commit();
    console.log(`  Firestore products seeded: ${Math.min(i + chunk.length, products.length)}/${products.length}`);
  }
  return true;
}

async function main() {
  if (!fs.existsSync(NORMALIZED_PATH)) {
    throw new Error('Run `node normalize-products.mjs` first.');
  }

  const products = JSON.parse(fs.readFileSync(NORMALIZED_PATH, 'utf8'));
  const categories = JSON.parse(fs.readFileSync(CATEGORIES_PATH, 'utf8'));
  const manifest = loadManifest();

  // Apply existing manifest URLs first
  for (const p of products) {
    if (manifest[p.docId]?.url) {
      p.imageUrl = manifest[p.docId].url;
      p.imagekitFileId = manifest[p.docId].fileId;
    }
  }

  if (!SKIP_IMAGEKIT) {
    console.log('Step 1: Uploading local product images to ImageKit...');
    await uploadToImageKit(products);
  }

  // Save updated normalized-products.json with ImageKit URLs
  fs.writeFileSync(NORMALIZED_PATH, JSON.stringify(products, null, 2), 'utf8');

  // Export lightweight catalog JSON to frontend/public for instant initial load & offline fallback
  const publicCatalog = products.map(({ localImagePath, ...rest }) => rest);
  fs.mkdirSync(path.dirname(CATALOG_EXPORT_PATH), { recursive: true });
  fs.writeFileSync(
    CATALOG_EXPORT_PATH,
    JSON.stringify({ categories, products: publicCatalog }),
    'utf8'
  );
  console.log(`Exported public catalog snapshot (${publicCatalog.length} items) to ${CATALOG_EXPORT_PATH}`);

  if (!SKIP_FIRESTORE) {
    console.log('Step 2: Seeding Firestore...');
    await seedFirestore(products, categories);
  }
}

main().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
