"use client";

import { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import {
  Search, ChevronLeft, ChevronRight, X,
  Edit2, Trash2, ExternalLink, RefreshCw,
  CheckCircle, XCircle, Package, Plus, ImagePlus,
} from "lucide-react";

import { adminFetch } from "@/lib/admin-fetch";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

// ── Types ──────────────────────────────────────────────────────────────────

type StockStatus = "in_stock" | "low_stock" | "out_of_stock";

interface Product {
  id:           string;
  slug:         string;
  name:         string;
  description?: string;
  price_lyd:    number;
  brand?:       { name: string } | null;
  images:       { url: string; alt?: string }[];
  stock_status: StockStatus;
  stock_qty:    number;
  is_active:    boolean;
  is_featured:  boolean;
  is_new:       boolean;
  original_url?: string;
  created_at:   string;
  updated_at:   string;
}

interface Pagination { total: number; page: number; limit: number; pages: number }

// ── Stock badge ────────────────────────────────────────────────────────────

const STOCK_CFG: Record<StockStatus, { label: string; cls: string }> = {
  in_stock:     { label: "In Stock",     cls: "text-green-400 bg-green-900/30"  },
  low_stock:    { label: "Low Stock",    cls: "text-yellow-400 bg-yellow-900/30" },
  out_of_stock: { label: "Out of Stock", cls: "text-red-400 bg-red-900/30"     },
};

function StockBadge({ status }: { status: StockStatus }) {
  const c = STOCK_CFG[status];
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-sm text-[9px] tracking-widest uppercase ${c.cls}`}>
      {c.label}
    </span>
  );
}

// ── Field helper ───────────────────────────────────────────────────────────

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-[10px] tracking-widest uppercase text-neutral-500 mb-1.5">{label}</label>
      {children}
    </div>
  );
}

// ── Add Product Drawer ─────────────────────────────────────────────────────

function AddProductDrawer({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (p: Product) => void;
}) {
  const [form, setForm] = useState({
    name:         "",
    brand_name:   "",
    price_lyd:    "",
    description:  "",
    stock_status: "in_stock" as StockStatus,
    stock_qty:    "0",
    is_active:    true,
    is_featured:  false,
    is_new:       true,
    original_url: "",
  });
  const [imageUrls, setImageUrls] = useState<string[]>([""]);
  const [saving, setSaving]       = useState(false);
  const [error, setError]         = useState("");

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [onClose]);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const toggle = (k: "is_active" | "is_featured" | "is_new") =>
    setForm((f) => ({ ...f, [k]: !f[k] }));

  const setImg = (i: number, val: string) =>
    setImageUrls((arr) => arr.map((u, idx) => idx === i ? val : u));

  const addImgRow = () => setImageUrls((arr) => [...arr, ""]);
  const removeImg = (i: number) => setImageUrls((arr) => arr.filter((_, idx) => idx !== i));

  const save = async () => {
    if (!form.name.trim()) { setError("Product name is required"); return; }
    if (!form.price_lyd || isNaN(Number(form.price_lyd))) { setError("Valid price is required"); return; }

    setSaving(true);
    setError("");

    try {
      const images = imageUrls
        .map((u) => u.trim())
        .filter((u) => u.startsWith("http"))
        .map((url) => ({ url }));

      const body: Record<string, unknown> = {
        name:         form.name.trim(),
        price_lyd:    Number(form.price_lyd),
        stock_status: form.stock_status,
        stock_qty:    Number(form.stock_qty),
        is_active:    form.is_active,
        is_featured:  form.is_featured,
        is_new:       form.is_new,
      };
      if (form.description.trim())  body.description  = form.description.trim();
      if (form.original_url.trim()) body.original_url = form.original_url.trim();
      if (form.brand_name.trim())   body.brand_name   = form.brand_name.trim();
      if (images.length)            body.images       = images;

      const res  = await adminFetch(`${API}/api/products`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? json.errors?.[0]?.msg ?? "Failed to create product");
      onCreated(json.data);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Create failed");
    } finally {
      setSaving(false);
    }
  };

  const firstImg = imageUrls[0]?.trim();

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/70" onClick={onClose} />
      <div className="fixed top-0 right-0 z-50 h-full w-full max-w-sm bg-neutral-900 border-l border-neutral-800 flex flex-col shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-neutral-800">
          <h2 className="text-xs tracking-widest uppercase font-medium">Add Product</h2>
          <button onClick={onClose} className="p-1 text-neutral-500 hover:text-white transition-colors">
            <X size={16} />
          </button>
        </div>

        {/* Preview thumbnail */}
        <div className="px-6 py-4 border-b border-neutral-800">
          <div className="relative w-16 h-16 bg-neutral-800 overflow-hidden rounded flex items-center justify-center">
            {firstImg && firstImg.startsWith("http") ? (
              <Image src={firstImg} alt="preview" fill className="object-cover" unoptimized />
            ) : (
              <ImagePlus size={20} className="text-neutral-600" />
            )}
          </div>
          <p className="text-[10px] text-neutral-600 mt-1.5 tracking-wide">Image preview (first URL)</p>
        </div>

        {/* Form */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">

          <Field label="Product Name *">
            <input
              value={form.name}
              onChange={set("name")}
              placeholder="e.g. Rouge Allure Velvet"
              className="w-full bg-neutral-800 border border-neutral-700 px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-neutral-500 transition-colors"
            />
          </Field>

          <Field label="Brand">
            <input
              value={form.brand_name}
              onChange={set("brand_name")}
              placeholder="e.g. CHANEL"
              className="w-full bg-neutral-800 border border-neutral-700 px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-neutral-500 transition-colors"
            />
          </Field>

          <Field label="Price (LYD) *">
            <input
              type="number"
              min={0}
              step={0.5}
              value={form.price_lyd}
              onChange={set("price_lyd")}
              placeholder="0"
              className="w-full bg-neutral-800 border border-neutral-700 px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-neutral-500 transition-colors"
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Stock Status">
              <select
                value={form.stock_status}
                onChange={set("stock_status")}
                className="w-full bg-neutral-800 border border-neutral-700 px-3 py-2 text-xs text-white focus:outline-none focus:border-neutral-500 transition-colors"
              >
                <option value="in_stock">In Stock</option>
                <option value="low_stock">Low Stock</option>
                <option value="out_of_stock">Out of Stock</option>
              </select>
            </Field>
            <Field label="Qty">
              <input
                type="number"
                min={0}
                value={form.stock_qty}
                onChange={set("stock_qty")}
                className="w-full bg-neutral-800 border border-neutral-700 px-3 py-2 text-xs text-white focus:outline-none focus:border-neutral-500 transition-colors"
              />
            </Field>
          </div>

          <Field label="Description">
            <textarea
              rows={3}
              value={form.description}
              onChange={set("description")}
              placeholder="Product description (optional)"
              className="w-full bg-neutral-800 border border-neutral-700 px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-neutral-500 transition-colors resize-none"
            />
          </Field>

          {/* Images */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[10px] tracking-widest uppercase text-neutral-500">Image URLs</label>
              <button
                type="button"
                onClick={addImgRow}
                className="text-[10px] tracking-widest uppercase text-neutral-400 hover:text-white transition-colors flex items-center gap-1"
              >
                <Plus size={10} /> Add
              </button>
            </div>
            <div className="space-y-2">
              {imageUrls.map((url, i) => (
                <div key={i} className="flex gap-2 items-center">
                  <input
                    value={url}
                    onChange={(e) => setImg(i, e.target.value)}
                    placeholder="https://..."
                    className="flex-1 bg-neutral-800 border border-neutral-700 px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-neutral-500 transition-colors"
                  />
                  {imageUrls.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeImg(i)}
                      className="text-neutral-600 hover:text-red-400 transition-colors"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <p className="text-[10px] text-neutral-600 mt-1.5 tracking-wide">
              Paste direct image URLs (right-click image → Copy image address)
            </p>
          </div>

          <Field label="Source URL (optional)">
            <input
              value={form.original_url}
              onChange={set("original_url")}
              placeholder="https://www.sephora.com.tr/p/..."
              className="w-full bg-neutral-800 border border-neutral-700 px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-neutral-500 transition-colors"
            />
          </Field>

          {/* Toggles */}
          <div className="space-y-3 pt-1">
            {(["is_active", "is_featured", "is_new"] as const).map((k) => (
              <label key={k} className="flex items-center justify-between cursor-pointer">
                <span className="text-[10px] tracking-widest uppercase text-neutral-400">
                  {k === "is_active" ? "Active (visible on site)" : k === "is_featured" ? "Featured" : "New arrival"}
                </span>
                <button
                  type="button"
                  onClick={() => toggle(k)}
                  className={`relative w-10 h-5 rounded-full transition-colors ${form[k] ? "bg-white" : "bg-neutral-700"}`}
                >
                  <span className={`absolute top-0.5 w-4 h-4 rounded-full transition-transform ${form[k] ? "translate-x-5 bg-black" : "translate-x-0.5 bg-neutral-500"}`} />
                </button>
              </label>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-5 border-t border-neutral-800 space-y-2">
          {error && <p className="text-[10px] text-red-400 tracking-wide">{error}</p>}
          <button
            onClick={save}
            disabled={saving}
            className="w-full bg-white text-black py-3 text-xs tracking-widest uppercase hover:bg-neutral-100 transition-colors disabled:opacity-40 flex items-center justify-center gap-2"
          >
            {saving ? <><RefreshCw size={12} className="animate-spin" /> Saving…</> : <><Plus size={12} /> Add Product</>}
          </button>
        </div>
      </div>
    </>
  );
}

// ── Edit Drawer ────────────────────────────────────────────────────────────

function EditDrawer({
  product,
  onClose,
  onSaved,
}: {
  product: Product;
  onClose: () => void;
  onSaved: (p: Product) => void;
}) {
  const [form, setForm] = useState({
    name:         product.name,
    price_lyd:    String(product.price_lyd),
    stock_status: product.stock_status,
    stock_qty:    String(product.stock_qty),
    is_active:    product.is_active,
    is_featured:  product.is_featured,
    is_new:       product.is_new,
    description:  product.description ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError]   = useState("");

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [onClose]);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const toggle = (k: "is_active" | "is_featured" | "is_new") =>
    setForm((f) => ({ ...f, [k]: !f[k] }));

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      const body = {
        name:         form.name,
        price_lyd:    Number(form.price_lyd),
        stock_status: form.stock_status,
        stock_qty:    Number(form.stock_qty),
        is_active:    form.is_active,
        is_featured:  form.is_featured,
        is_new:       form.is_new,
        description:  form.description || undefined,
      };
      const res  = await adminFetch(`${API}/api/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to save");
      onSaved(json.data);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/70" onClick={onClose} />
      <div className="fixed top-0 right-0 z-50 h-full w-full max-w-sm bg-neutral-900 border-l border-neutral-800 flex flex-col shadow-2xl">
        <div className="flex items-center justify-between px-6 py-5 border-b border-neutral-800">
          <h2 className="text-xs tracking-widest uppercase font-medium">Edit Product</h2>
          <button onClick={onClose} className="p-1 text-neutral-500 hover:text-white transition-colors">
            <X size={16} />
          </button>
        </div>

        {product.images[0] && (
          <div className="px-6 py-4 border-b border-neutral-800">
            <div className="relative w-16 h-16 bg-neutral-800 overflow-hidden rounded">
              <Image src={product.images[0].url} alt={product.name} fill className="object-cover" />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          <Field label="Product Name">
            <input value={form.name} onChange={set("name")}
              className="w-full bg-neutral-800 border border-neutral-700 px-3 py-2 text-xs text-white focus:outline-none focus:border-neutral-500 transition-colors" />
          </Field>

          <Field label="Price (LYD)">
            <input type="number" min={0} value={form.price_lyd} onChange={set("price_lyd")}
              className="w-full bg-neutral-800 border border-neutral-700 px-3 py-2 text-xs text-white focus:outline-none focus:border-neutral-500 transition-colors" />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Stock Status">
              <select value={form.stock_status} onChange={set("stock_status")}
                className="w-full bg-neutral-800 border border-neutral-700 px-3 py-2 text-xs text-white focus:outline-none focus:border-neutral-500 transition-colors">
                <option value="in_stock">In Stock</option>
                <option value="low_stock">Low Stock</option>
                <option value="out_of_stock">Out of Stock</option>
              </select>
            </Field>
            <Field label="Qty">
              <input type="number" min={0} value={form.stock_qty} onChange={set("stock_qty")}
                className="w-full bg-neutral-800 border border-neutral-700 px-3 py-2 text-xs text-white focus:outline-none focus:border-neutral-500 transition-colors" />
            </Field>
          </div>

          <Field label="Description">
            <textarea rows={4} value={form.description} onChange={set("description")}
              className="w-full bg-neutral-800 border border-neutral-700 px-3 py-2 text-xs text-white focus:outline-none focus:border-neutral-500 transition-colors resize-none" />
          </Field>

          <div className="space-y-3 pt-1">
            {(["is_active", "is_featured", "is_new"] as const).map((k) => (
              <label key={k} className="flex items-center justify-between cursor-pointer">
                <span className="text-[10px] tracking-widest uppercase text-neutral-400">
                  {k === "is_active" ? "Active (visible on site)" : k === "is_featured" ? "Featured" : "New arrival"}
                </span>
                <button
                  type="button"
                  onClick={() => toggle(k)}
                  className={`relative w-10 h-5 rounded-full transition-colors ${form[k] ? "bg-white" : "bg-neutral-700"}`}
                >
                  <span className={`absolute top-0.5 w-4 h-4 rounded-full transition-transform ${form[k] ? "translate-x-5 bg-black" : "translate-x-0.5 bg-neutral-500"}`} />
                </button>
              </label>
            ))}
          </div>

          {product.original_url && (
            <a href={product.original_url} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-2 text-[10px] tracking-wide text-neutral-500 hover:text-neutral-300 transition-colors">
              <ExternalLink size={11} /> View on Sephora
            </a>
          )}
        </div>

        <div className="px-6 py-5 border-t border-neutral-800 space-y-2">
          {error && <p className="text-[10px] text-red-400 tracking-wide">{error}</p>}
          <button
            onClick={save}
            disabled={saving}
            className="w-full bg-white text-black py-3 text-xs tracking-widest uppercase hover:bg-neutral-100 transition-colors disabled:opacity-40 flex items-center justify-center gap-2"
          >
            {saving && <RefreshCw size={12} className="animate-spin" />}
            Save Changes
          </button>
        </div>
      </div>
    </>
  );
}

// ── Delete Confirm ─────────────────────────────────────────────────────────

function DeleteConfirm({
  product,
  onCancel,
  onDeleted,
}: {
  product: Product;
  onCancel: () => void;
  onDeleted: (id: string) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");

  const confirm = async () => {
    setLoading(true);
    try {
      const res = await adminFetch(`${API}/api/products/${product.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      onDeleted(product.id);
    } catch {
      setError("Delete failed. Try again.");
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/70" onClick={onCancel} />
      <div className="relative bg-neutral-900 border border-neutral-800 p-6 w-full max-w-sm space-y-4 shadow-2xl">
        <h3 className="text-xs tracking-widest uppercase font-medium">Delete Product?</h3>
        <p className="text-xs text-neutral-400 tracking-wide leading-relaxed">
          <span className="text-white font-medium">{product.name}</span> will be permanently removed.
        </p>
        {error && <p className="text-[10px] text-red-400">{error}</p>}
        <div className="flex gap-3 pt-1">
          <button onClick={onCancel}
            className="flex-1 border border-neutral-700 text-neutral-300 py-2.5 text-xs tracking-widest uppercase hover:border-neutral-500 transition-colors">
            Cancel
          </button>
          <button onClick={confirm} disabled={loading}
            className="flex-1 bg-red-500 text-white py-2.5 text-xs tracking-widest uppercase hover:bg-red-600 transition-colors disabled:opacity-40">
            {loading ? "Deleting…" : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Page ───────────────────────────────────────────────────────────────────

export default function AdminProductsPage() {
  const [products, setProducts]     = useState<Product[]>([]);
  const [pagination, setPag]        = useState<Pagination | null>(null);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [stockFilter, setStockFilter] = useState("");
  const [page, setPage]             = useState(1);
  const [editing, setEditing]       = useState<Product | null>(null);
  const [deleting, setDeleting]     = useState<Product | null>(null);
  const [adding, setAdding]         = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sf = params.get("stock_status");
    if (sf) setStockFilter(sf);
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const p = new URLSearchParams({ page: String(page), limit: "20", is_active: "all" });
      if (search)      p.set("search", search);
      if (stockFilter) p.set("stock_status", stockFilter);
      const res  = await adminFetch(`${API}/api/products?${p}`);
      const json = await res.json();
      setProducts(json.data ?? []);
      setPag(json.pagination ?? null);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [page, search, stockFilter]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const quickStock = async (id: string, status: StockStatus) => {
    await adminFetch(`${API}/api/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock_status: status }),
    });
    setProducts((prev) => prev.map((p) => p.id === id ? { ...p, stock_status: status } : p));
  };

  const toggleActive = async (product: Product) => {
    const res  = await adminFetch(`${API}/api/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: !product.is_active }),
    });
    const json = await res.json();
    if (json.data) setProducts((prev) => prev.map((p) => p.id === product.id ? json.data : p));
  };

  const handleSaved   = (updated: Product) => setProducts((prev) => prev.map((p) => p.id === updated.id ? updated : p));
  const handleDeleted = (id: string) => { setProducts((prev) => prev.filter((p) => p.id !== id)); setDeleting(null); };
  const handleCreated = (p: Product) => { setProducts((prev) => [p, ...prev]); setAdding(false); };

  return (
    <>
      {adding   && <AddProductDrawer onClose={() => setAdding(false)} onCreated={handleCreated} />}
      {editing  && <EditDrawer product={editing} onClose={() => setEditing(null)} onSaved={handleSaved} />}
      {deleting && <DeleteConfirm product={deleting} onCancel={() => setDeleting(null)} onDeleted={handleDeleted} />}

      <div className="space-y-6 max-w-7xl">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] tracking-widest uppercase text-neutral-500">Admin</p>
            <h1 className="text-xl font-light tracking-widest uppercase">Products</h1>
          </div>
          <div className="flex items-center gap-3">
            {pagination && (
              <p className="text-[10px] tracking-widest uppercase text-neutral-500">{pagination.total} total</p>
            )}
            <button
              onClick={() => setAdding(true)}
              className="flex items-center gap-2 bg-white text-black px-4 py-2.5 text-xs tracking-widest uppercase hover:bg-neutral-100 transition-colors"
            >
              <Plus size={13} />
              Add Product
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 items-center">
          <form onSubmit={(e) => { e.preventDefault(); setSearch(searchInput); setPage(1); }}
            className="flex items-center gap-2 bg-neutral-900 border border-neutral-800 px-3 py-2 flex-1 min-w-[200px] max-w-sm">
            <Search size={13} className="text-neutral-600 flex-shrink-0" />
            <input
              type="text"
              placeholder="Search products…"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="flex-1 text-xs bg-transparent text-neutral-200 placeholder:text-neutral-600 focus:outline-none tracking-wide"
            />
            {searchInput && (
              <button type="button" onClick={() => { setSearchInput(""); setSearch(""); setPage(1); }}>
                <X size={12} className="text-neutral-500 hover:text-white" />
              </button>
            )}
          </form>

          <div className="flex gap-1.5 flex-wrap">
            {(["", "in_stock", "low_stock", "out_of_stock"] as const).map((s) => (
              <button key={s} onClick={() => { setStockFilter(s); setPage(1); }}
                className={`px-3 py-1.5 text-[9px] tracking-widest uppercase rounded-sm transition-colors ${
                  stockFilter === s ? "bg-white text-black" : "bg-neutral-800 text-neutral-400 hover:bg-neutral-700"
                }`}>
                {s === "" ? "All" : s.replace("_", " ")}
              </button>
            ))}
          </div>

          <button onClick={fetchProducts}
            className="p-2 bg-neutral-900 border border-neutral-800 text-neutral-500 hover:text-white hover:border-neutral-600 transition-colors">
            <RefreshCw size={13} />
          </button>
        </div>

        {/* Table */}
        <div className="bg-neutral-900 border border-neutral-800 overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-neutral-800">
                {["Product", "Price", "Stock", "Status", "Flags", ""].map((h) => (
                  <th key={h} className="text-left text-[9px] tracking-widest uppercase text-neutral-500 px-4 py-3 font-normal">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/50">
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 6 }).map((_, j) => (
                      <td key={j} className="px-4 py-4">
                        <div className="h-3 bg-neutral-800 rounded animate-pulse w-24" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-16 text-center">
                    <Package size={28} className="mx-auto text-neutral-700 mb-3" />
                    <p className="text-[10px] tracking-widest uppercase text-neutral-600 mb-4">No products found</p>
                    <button
                      onClick={() => setAdding(true)}
                      className="inline-flex items-center gap-2 bg-white text-black px-4 py-2 text-xs tracking-widest uppercase hover:bg-neutral-100 transition-colors"
                    >
                      <Plus size={12} /> Add First Product
                    </button>
                  </td>
                </tr>
              ) : products.map((p) => (
                <tr key={p.id} className="hover:bg-neutral-800/30 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative w-10 h-10 bg-neutral-800 flex-shrink-0 overflow-hidden rounded">
                        {p.images[0] ? (
                          <Image src={p.images[0].url} alt={p.name} fill className="object-cover" />
                        ) : (
                          <Package size={14} className="absolute inset-0 m-auto text-neutral-600" />
                        )}
                      </div>
                      <div>
                        <p className="text-xs font-medium tracking-wide text-white line-clamp-1 max-w-[200px]">{p.name}</p>
                        <p className="text-[10px] text-neutral-500 tracking-wide mt-0.5">
                          {p.brand?.name && <span className="text-neutral-400">{p.brand.name} · </span>}
                          Updated {new Date(p.updated_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3">
                    <p className="text-xs font-medium tracking-widest text-white">{Number(p.price_lyd).toFixed(0)} LYD</p>
                  </td>

                  <td className="px-4 py-3">
                    <div className="space-y-1">
                      <StockBadge status={p.stock_status} />
                      <p className="text-[9px] text-neutral-500 tracking-wide">qty: {p.stock_qty}</p>
                    </div>
                  </td>

                  <td className="px-4 py-3">
                    <button
                      onClick={() => toggleActive(p)}
                      title={p.is_active ? "Active — click to hide" : "Hidden — click to show"}
                      className={`flex items-center gap-1.5 text-[10px] tracking-wide transition-colors ${
                        p.is_active ? "text-green-400 hover:text-green-300" : "text-neutral-600 hover:text-neutral-400"
                      }`}
                    >
                      {p.is_active ? <CheckCircle size={13} /> : <XCircle size={13} />}
                      {p.is_active ? "Active" : "Hidden"}
                    </button>
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex gap-1.5">
                      {p.is_featured && <span className="text-[9px] px-1.5 py-0.5 bg-yellow-900/30 text-yellow-500 rounded-sm tracking-widest uppercase">★ Featured</span>}
                      {p.is_new      && <span className="text-[9px] px-1.5 py-0.5 bg-blue-900/30 text-blue-400 rounded-sm tracking-widest uppercase">New</span>}
                    </div>
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <select
                        value={p.stock_status}
                        onChange={(e) => quickStock(p.id, e.target.value as StockStatus)}
                        className="bg-neutral-800 border border-neutral-700 text-[9px] tracking-widest uppercase text-neutral-400 px-1.5 py-1 focus:outline-none focus:border-neutral-500 transition-colors"
                      >
                        <option value="in_stock">In Stock</option>
                        <option value="low_stock">Low</option>
                        <option value="out_of_stock">Out</option>
                      </select>

                      <button onClick={() => setEditing(p)}
                        className="p-1.5 text-neutral-500 hover:text-white hover:bg-neutral-700 rounded transition-colors"
                        title="Edit product">
                        <Edit2 size={13} />
                      </button>

                      {p.original_url && (
                        <a href={p.original_url} target="_blank" rel="noopener noreferrer"
                          className="p-1.5 text-neutral-500 hover:text-white hover:bg-neutral-700 rounded transition-colors">
                          <ExternalLink size={13} />
                        </a>
                      )}

                      <button onClick={() => setDeleting(p)}
                        className="p-1.5 text-neutral-600 hover:text-red-400 hover:bg-neutral-700 rounded transition-colors">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination && pagination.pages > 1 && (
          <div className="flex items-center justify-between">
            <p className="text-[10px] tracking-widest uppercase text-neutral-500">
              Page {pagination.page} of {pagination.pages} · {pagination.total} products
            </p>
            <div className="flex gap-2">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1}
                className="p-2 bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-600 transition-colors disabled:opacity-30">
                <ChevronLeft size={13} />
              </button>
              <button onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))} disabled={page >= pagination.pages}
                className="p-2 bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-600 transition-colors disabled:opacity-30">
                <ChevronRight size={13} />
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
