# KIZLAB — Biomedical Equipment, Laboratory Solutions & Lifecycle Engineering

Standalone full-stack web application for **KIZLAB** (`info@kizlabug.com`), serving healthcare institutions, diagnostic laboratories, universities, and NGOs across **Uganda**, the **Democratic Republic of the Congo (DRC)**, and **South Sudan**.

## Architecture

- **Frontend (`frontend/`)**: React + Vite + Tailwind CSS (Clinical Blue & White glassmorphic theme), Firebase Auth & Firestore, EN/TR/FR multilingual switcher, deployed on **Firebase Hosting**.
- **Backend (`backend/`)**: Node.js + Express API ready for **Render**, providing the Firestore-backed RAG **AI Receptionist** (Gemini API primary with automatic Groq API fallback) and admin-authenticated **ImageKit** upload endpoints.
- **Migration Scripts (`scripts/`)**: Idempotent normalization, ImageKit bulk upload, Firestore seeding, and admin provisioning.
- **Security Rules (`firestore.rules`)**: Production-grade Firestore Security Rules enforcing public catalog reads, owner-only wishlists/quote history, public quotation creation, and strict admin-only writes.

## Contact Channels
- **Phone:** `0772250012`
- **WhatsApp:** `https://wa.me/256752195921`
- **Email:** `info@kizlabug.com`

## Local Development

### 1. Backend API (Render-ready)
```bash
cd backend
cp .env.example .env   # fill in your keys
npm install
npm run dev            # http://localhost:4000
```

### 2. Frontend App (Firebase Hosting)
```bash
cd frontend
cp .env.example .env   # fill in Firebase web config & VITE_API_BASE_URL
npm install
npm run dev            # http://localhost:5173
```

### 3. Product Normalization, ImageKit Migration & Firestore Seeding
```bash
cd scripts
npm install
node normalize-products.mjs
node migrate-imagekit-firestore.mjs
```
*Re-running `migrate-imagekit-firestore.mjs` uses `upload-manifest.json` so already-uploaded images are never duplicated.*

### 4. Granting Admin Access
Admin Panel (`/admin`) is strictly restricted to users verified via Firebase Auth custom claims (`admin: true`) or the `admins/{uid}` Firestore collection:
```bash
cd scripts
node set-admin.mjs admin@kizlabug.com
```

## Deployment

- **Firebase Hosting & Rules:**
  ```bash
  cd frontend && npm run build
  cd ..
  firebase deploy --only hosting,firestore:rules,firestore:indexes
  ```
- **Render Backend:** Connect this GitHub repository in Render using `backend/render.yaml` and set the environment secrets (`FIREBASE_SERVICE_ACCOUNT_JSON`, `IMAGEKIT_*`, `GEMINI_API_KEY`, `GROQ_API_KEY`, `ALLOWED_ORIGINS`).
