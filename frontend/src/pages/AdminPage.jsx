import { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  BookOpen,
  ClipboardList,
  Edit3,
  Loader2,
  Lock,
  Package,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL, auth, db } from '../lib/firebase';
import { clearCatalogCache, loadCatalog } from '../lib/catalog';
import { DISCIPLINES } from '../lib/disciplines';

const EMPTY_PRODUCT = {
  docId: '',
  name: '',
  model: '',
  category: 'Laboratory Ventilation',
  discipline: 'biosafety-clean-air',
  description: '',
  highlightsText: '',
  imageUrl: '',
  imagekitFileId: '',
  regions: ['Uganda', 'DRC', 'South Sudan'],
  regionalAvailabilityNote:
    'Supplied from KIZLAB Uganda headquarters with nationwide delivery and cross-border export to DRC and South Sudan.',
  inStock: true,
  isFeatured: false,
  isActive: true,
};

const EMPTY_KB = {
  id: '',
  title: '',
  topic: 'services',
  content: '',
  tagsText: '',
};

export default function AdminPage() {
  const { user, isAdmin, loading, setAuthModalOpen } = useAuth();
  const [tab, setTab] = useState('products');

  const [products, setProducts] = useState([]);
  const [prodSearch, setProdSearch] = useState('');
  const [prodForm, setProdForm] = useState(EMPTY_PRODUCT);
  const [editingProd, setEditingProd] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [savingProd, setSavingProd] = useState(false);

  const [inquiries, setInquiries] = useState([]);
  const [loadingInq, setLoadingInq] = useState(false);

  const [kbItems, setKbItems] = useState([]);
  const [kbForm, setKbForm] = useState(EMPTY_KB);
  const [savingKb, setSavingKb] = useState(false);

  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!isAdmin) return;
    refreshAll();
  }, [isAdmin]);

  async function refreshAll() {
    clearCatalogCache();
    const { products: p } = await loadCatalog({ forceRefresh: true });
    setProducts(p);
    await Promise.all([loadInquiries(), loadKb()]);
  }

  async function loadInquiries() {
    setLoadingInq(true);
    try {
      const snap = await getDocs(query(collection(db, 'inquiries'), orderBy('createdAt', 'desc')));
      setInquiries(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch {
      setInquiries([]);
    } finally {
      setLoadingInq(false);
    }
  }

  async function loadKb() {
    try {
      const snap = await getDocs(collection(db, 'knowledge_base'));
      setKbItems(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch {
      setKbItems([]);
    }
  }

  async function handleImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file || !auth.currentUser) return;
    setUploadingImg(true);
    setNotice('');
    try {
      const token = await auth.currentUser.getIdToken();
      const fd = new FormData();
      fd.append('file', file);
      fd.append('fileName', file.name);
      const res = await fetch(`${API_BASE_URL}/api/imagekit/upload`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'ImageKit upload failed');
      setProdForm((prev) => ({
        ...prev,
        imageUrl: data.url,
        imagekitFileId: data.fileId,
      }));
      setNotice('Image uploaded to ImageKit successfully.');
    } catch (err) {
      setNotice(`Upload error: ${err.message}`);
    } finally {
      setUploadingImg(false);
    }
  }

  async function handleSaveProduct(e) {
    e.preventDefault();
    setSavingProd(true);
    setNotice('');
    try {
      const slug = prodForm.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 80);
      const docId = prodForm.docId || `${Date.now()}-${slug}`;
      const disciplineObj = DISCIPLINES.find((d) => d.id === prodForm.discipline);
      const payload = {
        docId,
        slug,
        name: prodForm.name.trim(),
        model: prodForm.model.trim(),
        category: prodForm.category.trim(),
        categorySlug: prodForm.category.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        discipline: prodForm.discipline,
        disciplineLabel: disciplineObj?.name || 'Lab Infrastructure & Water Systems',
        description: prodForm.description.trim(),
        summary: prodForm.description.trim().slice(0, 210),
        highlights: prodForm.highlightsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        imageUrl: prodForm.imageUrl.trim() || null,
        imagekitFileId: prodForm.imagekitFileId || null,
        regions: prodForm.regions,
        regionalAvailabilityNote: prodForm.regionalAvailabilityNote.trim(),
        inStock: Boolean(prodForm.inStock),
        isFeatured: Boolean(prodForm.isFeatured),
        isActive: Boolean(prodForm.isActive),
        store: 'KIZLAB',
        updatedAt: serverTimestamp(),
      };

      await setDoc(doc(db, 'products', docId), payload, { merge: true });
      setNotice(`Saved product "${payload.name}" to Firestore.`);
      setProdForm(EMPTY_PRODUCT);
      setEditingProd(false);
      await refreshAll();
    } catch (err) {
      setNotice(`Save failed: ${err.message}`);
    } finally {
      setSavingProd(false);
    }
  }

  async function handleDeleteProduct(p) {
    if (!window.confirm(`Delete "${p.name}" from Firestore?`)) return;
    await deleteDoc(doc(db, 'products', p.docId));
    setNotice(`Deleted "${p.name}".`);
    await refreshAll();
  }

  async function handleInquiryStatus(inqId, status) {
    await updateDoc(doc(db, 'inquiries', inqId), { status, updatedAt: serverTimestamp() });
    setInquiries((prev) => prev.map((i) => (i.id === inqId ? { ...i, status } : i)));
  }

  async function handleSaveKb(e) {
    e.preventDefault();
    setSavingKb(true);
    try {
      const payload = {
        title: kbForm.title.trim(),
        topic: kbForm.topic.trim() || 'general',
        content: kbForm.content.trim(),
        tags: kbForm.tagsText
          .split(',')
          .map((t) => t.trim().toLowerCase())
          .filter(Boolean),
        regions: ['Uganda', 'DRC', 'South Sudan'],
        updatedAt: serverTimestamp(),
      };
      if (kbForm.id) {
        await setDoc(doc(db, 'knowledge_base', kbForm.id), payload, { merge: true });
      } else {
        await addDoc(collection(db, 'knowledge_base'), payload);
      }
      setKbForm(EMPTY_KB);
      await loadKb();
      if (auth.currentUser) {
        const token = await auth.currentUser.getIdToken();
        fetch(`${API_BASE_URL}/api/chat/refresh-cache`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        }).catch(() => {});
      }
      setNotice('RAG Knowledge Base entry saved.');
    } catch (err) {
      setNotice(`KB save error: ${err.message}`);
    } finally {
      setSavingKb(false);
    }
  }

  async function handleDeleteKb(id) {
    if (!window.confirm('Delete this knowledge base entry?')) return;
    await deleteDoc(doc(db, 'knowledge_base', id));
    await loadKb();
  }

  if (loading) {
    return <div className="p-16 text-center text-sm text-slate-500">Verifying credentials...</div>;
  }

  if (!user || !isAdmin) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center">
        <div className="rounded-3xl bg-white border border-navy/10 shadow-glass p-8 space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-navy text-coral flex items-center justify-center">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-extrabold text-navy">Admin Access Restricted</h1>
          <p className="text-sm text-slate-600">
            This area is restricted to authorized KIZLAB administrators verified through Firebase Authentication.
          </p>
          {!user && (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="w-full py-3 rounded-xl bg-crimson hover:bg-crimson-dark text-white text-sm font-bold"
            >
              Sign In
            </button>
          )}
        </div>
      </div>
    );
  }

  const visibleProducts = products
    .filter((p) => {
      const q = prodSearch.trim().toLowerCase();
      if (!q) return true;
      return `${p.name} ${p.model || ''} ${p.category || ''}`.toLowerCase().includes(q);
    })
    .slice(0, 40);

  return (
    <div className="min-h-screen bg-surface py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="rounded-3xl bg-navy text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-glass-lg">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-8 h-8 text-coral" />
            <div>
              <h1 className="text-2xl font-extrabold">KIZLAB Admin Panel</h1>
              <p className="text-xs text-coral">Signed in as {user.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={refreshAll}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-crimson text-xs font-bold transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh Data
          </button>
        </div>

        {notice && (
          <div className="px-4 py-3 rounded-2xl bg-rose-tint border border-coral text-xs font-bold text-crimson">
            {notice}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'products', label: `Products (${products.length})`, icon: Package },
            { id: 'inquiries', label: `Inquiries (${inquiries.length})`, icon: ClipboardList },
            { id: 'kb', label: `RAG Knowledge Base (${kbItems.length})`, icon: BookOpen },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                  tab === t.id
                    ? 'bg-crimson text-white shadow-sm'
                    : 'bg-white border border-navy/10 text-navy hover:bg-rose-tint hover:text-crimson'
                }`}
              >
                <Icon className="w-4 h-4" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: PRODUCTS CRUD */}
        {tab === 'products' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row gap-3 justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={prodSearch}
                  onChange={(e) => setProdSearch(e.target.value)}
                  placeholder="Search products to edit..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-navy/15 bg-white text-sm text-navy"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  setProdForm(EMPTY_PRODUCT);
                  setEditingProd(true);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-crimson hover:bg-crimson-dark text-white text-xs font-bold"
              >
                <Plus className="w-4 h-4" /> Add Product
              </button>
            </div>

            {editingProd && (
              <form onSubmit={handleSaveProduct} className="rounded-3xl bg-white border border-navy/10 shadow-glass p-6 space-y-4">
                <h2 className="text-lg font-extrabold text-navy">
                  {prodForm.docId ? 'Edit Product' : 'New KIZLAB Product'}
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    placeholder="Product Title"
                    value={prodForm.name}
                    onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                    className="px-4 py-2.5 rounded-xl border border-navy/15 text-sm text-navy"
                  />
                  <input
                    type="text"
                    placeholder="Model Number(s)"
                    value={prodForm.model}
                    onChange={(e) => setProdForm({ ...prodForm, model: e.target.value })}
                    className="px-4 py-2.5 rounded-xl border border-navy/15 text-sm text-navy"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Category Name"
                    value={prodForm.category}
                    onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })}
                    className="px-4 py-2.5 rounded-xl border border-navy/15 text-sm text-navy"
                  />
                  <select
                    value={prodForm.discipline}
                    onChange={(e) => setProdForm({ ...prodForm, discipline: e.target.value })}
                    className="px-4 py-2.5 rounded-xl border border-navy/15 text-sm text-navy bg-white"
                  >
                    {DISCIPLINES.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 items-center">
                  <input
                    type="url"
                    placeholder="ImageKit Image URL"
                    value={prodForm.imageUrl}
                    onChange={(e) => setProdForm({ ...prodForm, imageUrl: e.target.value })}
                    className="flex-1 w-full px-4 py-2.5 rounded-xl border border-navy/15 text-sm text-navy"
                  />
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-tint hover:bg-crimson hover:text-white text-crimson text-xs font-bold cursor-pointer shrink-0 border border-coral/50 transition-colors">
                    {uploadingImg ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                    Upload to ImageKit
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                </div>

                <textarea
                  rows={3}
                  required
                  placeholder="Product Description"
                  value={prodForm.description}
                  onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-navy/15 text-sm text-navy"
                />

                <textarea
                  rows={3}
                  placeholder="Highlights (one per line)"
                  value={prodForm.highlightsText}
                  onChange={(e) => setProdForm({ ...prodForm, highlightsText: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-navy/15 text-sm text-navy"
                />

                <input
                  type="text"
                  placeholder="Supply & Delivery Note"
                  value={prodForm.regionalAvailabilityNote}
                  onChange={(e) =>
                    setProdForm({ ...prodForm, regionalAvailabilityNote: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-navy/15 text-sm text-navy"
                />

                <div className="flex flex-wrap items-center gap-5 text-xs font-bold text-navy">
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={prodForm.inStock}
                      onChange={(e) => setProdForm({ ...prodForm, inStock: e.target.checked })}
                    />
                    In Stock
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={prodForm.isFeatured}
                      onChange={(e) => setProdForm({ ...prodForm, isFeatured: e.target.checked })}
                    />
                    Featured
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={prodForm.isActive}
                      onChange={(e) => setProdForm({ ...prodForm, isActive: e.target.checked })}
                    />
                    Active / Visible
                  </label>
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={savingProd}
                    className="px-6 py-2.5 rounded-xl bg-crimson hover:bg-crimson-dark text-white text-xs font-bold"
                  >
                    {savingProd ? 'Saving...' : 'Save Product'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingProd(false)}
                    className="px-5 py-2.5 rounded-xl border border-navy/15 text-xs font-bold text-navy"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="rounded-3xl bg-white border border-navy/10 shadow-glass overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-surface text-navy uppercase font-bold border-b border-navy/10">
                    <tr>
                      <th className="px-4 py-3">Product</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Featured</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-navy/10">
                    {visibleProducts.map((p) => (
                      <tr key={p.docId} className="hover:bg-surface">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={p.imageUrl || '/kizlab-logo.jpg'}
                              alt={p.name}
                              className="w-10 h-10 rounded-lg object-contain bg-white border border-navy/10 p-0.5 shrink-0"
                            />
                            <div>
                              <div className="font-bold text-navy">{p.name}</div>
                              <div className="text-[11px] text-crimson">{p.model}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-600">{p.category}</td>
                        <td className="px-4 py-3">
                          {p.isFeatured ? (
                            <span className="px-2 py-0.5 rounded-full bg-rose-tint text-crimson font-bold">
                              Featured
                            </span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right space-x-1">
                          <button
                            type="button"
                            onClick={() => {
                              setProdForm({
                                ...EMPTY_PRODUCT,
                                ...p,
                                highlightsText: (p.highlights || []).join('\n'),
                                imageUrl: p.imageUrl || '',
                                imagekitFileId: p.imagekitFileId || '',
                              });
                              setEditingProd(true);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="inline-flex p-2 rounded-lg text-navy hover:bg-surface"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(p)}
                            className="inline-flex p-2 rounded-lg text-crimson hover:bg-rose-tint"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: INQUIRIES */}
        {tab === 'inquiries' && (
          <div className="space-y-3">
            {loadingInq ? (
              <div className="p-8 text-center text-sm text-slate-500">Loading inquiries...</div>
            ) : inquiries.length === 0 ? (
              <div className="rounded-2xl bg-white border border-navy/10 shadow-glass p-8 text-center text-sm text-slate-500">
                No customer quotation requests yet.
              </div>
            ) : (
              inquiries.map((inq) => (
                <div key={inq.id} className="rounded-2xl bg-white border border-navy/10 shadow-glass p-5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-extrabold text-navy">
                        {inq.name} {inq.organization ? `· ${inq.organization}` : ''}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {inq.email} · {inq.phone} · {inq.region}
                      </p>
                    </div>
                    <select
                      value={inq.status || 'new'}
                      onChange={(e) => handleInquiryStatus(inq.id, e.target.value)}
                      className="px-3 py-1.5 rounded-xl border border-navy/15 bg-white text-xs font-bold text-navy"
                    >
                      <option value="new">New</option>
                      <option value="reviewed">Reviewed</option>
                      <option value="quoted">Quoted</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>
                  <p className="text-xs text-slate-700">{inq.message}</p>
                  {Array.isArray(inq.items) && inq.items.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {inq.items.map((it, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-lg bg-rose-tint text-[11px] font-bold text-crimson"
                        >
                          {it.qty}× {it.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 3: RAG KNOWLEDGE BASE */}
        {tab === 'kb' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form onSubmit={handleSaveKb} className="lg:col-span-5 rounded-3xl bg-white border border-navy/10 shadow-glass p-6 space-y-3.5 h-fit">
              <h2 className="text-base font-extrabold text-navy">
                {kbForm.id ? 'Edit Knowledge Entry' : 'Add RAG Knowledge Entry'}
              </h2>
              <input
                type="text"
                required
                placeholder="Title (e.g. DRC Cross-Border Supply)"
                value={kbForm.title}
                onChange={(e) => setKbForm({ ...kbForm, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-navy/15 text-sm text-navy"
              />
              <input
                type="text"
                placeholder="Topic (company, services, regions, faq)"
                value={kbForm.topic}
                onChange={(e) => setKbForm({ ...kbForm, topic: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-navy/15 text-sm text-navy"
              />
              <textarea
                rows={5}
                required
                placeholder="Grounded factual content for the KIZLAB AI Receptionist..."
                value={kbForm.content}
                onChange={(e) => setKbForm({ ...kbForm, content: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-navy/15 text-sm text-navy"
              />
              <input
                type="text"
                placeholder="Comma-separated tags (e.g. uganda, drc, warranty)"
                value={kbForm.tagsText}
                onChange={(e) => setKbForm({ ...kbForm, tagsText: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-navy/15 text-sm text-navy"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={savingKb}
                  className="px-5 py-2.5 rounded-xl bg-crimson hover:bg-crimson-dark text-white text-xs font-bold"
                >
                  {savingKb ? 'Saving...' : 'Save Entry'}
                </button>
                {kbForm.id && (
                  <button
                    type="button"
                    onClick={() => setKbForm(EMPTY_KB)}
                    className="px-4 py-2.5 rounded-xl border border-navy/15 text-xs font-bold text-navy"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {kbItems.map((entry) => (
                <div key={entry.id} className="rounded-2xl bg-white border border-navy/10 shadow-glass p-5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="px-2 py-0.5 rounded-full bg-rose-tint text-crimson text-[10px] font-bold uppercase">
                        {entry.topic}
                      </span>
                      <h3 className="text-sm font-extrabold text-navy mt-1">{entry.title}</h3>
                    </div>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          setKbForm({
                            id: entry.id,
                            title: entry.title || '',
                            topic: entry.topic || '',
                            content: entry.content || '',
                            tagsText: (entry.tags || []).join(', '),
                          })
                        }
                        className="p-2 rounded-lg text-navy hover:bg-surface"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteKb(entry.id)}
                        className="p-2 rounded-lg text-crimson hover:bg-rose-tint"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">{entry.content}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
