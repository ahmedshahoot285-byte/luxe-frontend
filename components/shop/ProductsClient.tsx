"use client";

import { useState, useEffect, useCallback, useTransition, useRef } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { SlidersHorizontal, Search, X } from "lucide-react";
import { clsx } from "clsx";
import ProductGrid from "./ProductGrid";
import Pagination from "./Pagination";
import ActiveFilters from "./ActiveFilters";
import { fetchProducts, fetchCategories, ApiProduct, ApiCategory } from "@/lib/api";
import { Product } from "./ProductCard";

// ── Constants ──────────────────────────────────────────────────────────────

const SORT_OPTIONS = [
  { label: "Newest",         value: "newest"     },
  { label: "Price: Low–High",value: "price_asc"  },
  { label: "Price: High–Low",value: "price_desc" },
  { label: "A–Z",            value: "name_asc"   },
];

const PRICE_PRESETS = [
  { label: "Under 150 LYD", min: "",    max: "149"  },
  { label: "150–300 LYD",   min: "150", max: "300"  },
  { label: "300–500 LYD",   min: "300", max: "500"  },
  { label: "500+ LYD",      min: "500", max: ""     },
];

const STOCK_OPTIONS = [
  { label: "In Stock",  value: "in_stock"  },
  { label: "Low Stock", value: "low_stock" },
];

const LIMIT = 12;

// ── Adapter ────────────────────────────────────────────────────────────────

function toCardProduct(p: ApiProduct): Product {
  return {
    id:           p.id,
    slug:         p.slug,
    name:         p.name,
    brand:        p.brand_name ?? "",
    price_lyd:    Number(p.price_lyd),
    image:        p.images?.[0]?.url ?? "https://placehold.co/400x533/f5f5f5/1a1a1a?text=Product",
    category:     p.category_name ?? "",
    is_new:       p.is_new,
    stock_status: p.stock_status,
  };
}

// ── useDebounce ────────────────────────────────────────────────────────────

function useDebounce<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(t);
  }, [value, delayMs]);
  return debounced;
}

// ── Main component ─────────────────────────────────────────────────────────

interface ProductsClientProps {
  /** Pre-select a category tab (e.g. when rendered from /category/[slug]) */
  initialCategory?: string;
}

export default function ProductsClient({ initialCategory }: ProductsClientProps = {}) {
  const router   = useRouter();
  const pathname = usePathname();
  const params   = useSearchParams();
  const [isPending, startTransition] = useTransition();

  // ── Filter state (mirrors URL) ───────────────────────────────────────────
  const [search,   setSearch]   = useState(params.get("q")        ?? "");
  const [category, setCategory] = useState(params.get("category") ?? initialCategory ?? "");
  const [sort,     setSort]     = useState(params.get("sort")      ?? "newest");
  const [page,     setPage]     = useState(Number(params.get("page") ?? 1));
  const [minPrice, setMinPrice] = useState(params.get("min") ?? "");
  const [maxPrice, setMaxPrice] = useState(params.get("max") ?? "");
  const [stock,    setStock]    = useState(params.get("stock") ?? "");

  // Debounce search (300ms) and price inputs (600ms) independently
  const dSearch   = useDebounce(search,   300);
  const dMinPrice = useDebounce(minPrice, 600);
  const dMaxPrice = useDebounce(maxPrice, 600);

  // ── Categories from API ──────────────────────────────────────────────────
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  useEffect(() => {
    fetchCategories().then((res) => setCategories(res.data));
  }, []);

  // ── Product data ──────────────────────────────────────────────────────────
  const [products,    setProducts]    = useState<Product[]>([]);
  const [totalPages,  setTotalPages]  = useState(1);
  const [total,       setTotal]       = useState(0);
  const [loading,     setLoading]     = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Prevents the price-debounce effect from firing a second URL push when a
  // preset button was already clicked (which pushes immediately).
  const skipPriceDebounceRef = useRef(false);

  // Track whether price inputs were set by a preset (to show preset as selected)
  const [pricePreset, setPricePreset] = useState<string | null>(
    () => {
      const min = params.get("min") ?? "";
      const max = params.get("max") ?? "";
      return PRICE_PRESETS.find((p) => p.min === min && p.max === max)?.label ?? null;
    }
  );

  // ── Sync URL → state on navigation ───────────────────────────────────────
  const prevParamsRef = useRef(params.toString());
  useEffect(() => {
    if (params.toString() === prevParamsRef.current) return;
    prevParamsRef.current = params.toString();
    setSearch(params.get("q")        ?? "");
    setCategory(params.get("category") ?? "");
    setSort(params.get("sort")        ?? "newest");
    setPage(Number(params.get("page") ?? 1));
    setMinPrice(params.get("min") ?? "");
    setMaxPrice(params.get("max") ?? "");
    setStock(params.get("stock") ?? "");
  }, [params]);

  // ── Fetch products ────────────────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    fetchProducts({
      page,
      limit:        LIMIT,
      search:       dSearch       || undefined,
      category:     category      || undefined,
      sort,
      min_price:    dMinPrice !== "" ? Number(dMinPrice) : undefined,
      max_price:    dMaxPrice !== "" ? Number(dMaxPrice) : undefined,
      stock_status: stock         || undefined,
    }).then((res) => {
      if (cancelled) return;
      setProducts(res.data.map(toCardProduct));
      setTotalPages(res.pagination.pages);
      setTotal(res.pagination.total);
      setLoading(false);
    }).catch(() => {
      if (!cancelled) setLoading(false);
    });

    return () => { cancelled = true; };
  }, [page, dSearch, category, sort, dMinPrice, dMaxPrice, stock]);

  // ── Push filters to URL ───────────────────────────────────────────────────
  const pushUrl = useCallback(
    (overrides: Record<string, string | number | undefined>) => {
      const next: Record<string, string | number | undefined> = {
        q:        search,
        category,
        sort,
        page:     String(page),
        min:      minPrice || undefined,
        max:      maxPrice || undefined,
        stock:    stock    || undefined,
        ...overrides,
      };
      const qs = new URLSearchParams();
      Object.entries(next).forEach(([k, v]) => {
        if (v !== undefined && v !== "" && v !== "newest" && v !== "1") {
          qs.set(k, String(v));
        }
      });
      startTransition(() => {
        router.push(`${pathname}?${qs}`, { scroll: false });
      });
    },
    [router, pathname, search, category, sort, page, minPrice, maxPrice, stock]
  );

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleSearch = (val: string) => {
    setSearch(val);
    setPage(1);
    pushUrl({ q: val || undefined, page: undefined });
  };

  const handleCategory = (val: string) => {
    setCategory(val);
    setPage(1);
    pushUrl({ category: val || undefined, page: undefined });
  };

  const handleSort = (val: string) => {
    setSort(val);
    setPage(1);
    pushUrl({ sort: val, page: undefined });
  };

  const handlePage = (p: number) => {
    setPage(p);
    pushUrl({ page: p });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePricePreset = (preset: typeof PRICE_PRESETS[number]) => {
    // Mark that we're pushing immediately so the debounce effect skips its push
    skipPriceDebounceRef.current = true;
    setPricePreset(preset.label);
    setMinPrice(preset.min);
    setMaxPrice(preset.max);
    setPage(1);
    pushUrl({ min: preset.min || undefined, max: preset.max || undefined, page: undefined });
  };

  const handleMinPrice = (val: string) => {
    // User is typing — let the debounce effect handle the URL push
    skipPriceDebounceRef.current = false;
    setPricePreset(null);
    setMinPrice(val);
    setPage(1);
  };

  const handleMaxPrice = (val: string) => {
    skipPriceDebounceRef.current = false;
    setPricePreset(null);
    setMaxPrice(val);
    setPage(1);
  };

  const clearPricePreset = () => {
    skipPriceDebounceRef.current = true;
    setPricePreset(null);
    setMinPrice("");
    setMaxPrice("");
    setPage(1);
    pushUrl({ min: undefined, max: undefined, page: undefined });
  };

  const handleStock = (val: string) => {
    const next = stock === val ? "" : val; // toggle
    setStock(next);
    setPage(1);
    pushUrl({ stock: next || undefined, page: undefined });
  };

  const clearFilter = (key: "search" | "category" | "sort" | "price" | "stock" | "all") => {
    const u: Record<string, string | undefined> = {};
    if (key === "all" || key === "search")   { setSearch("");           u.q        = undefined; }
    if (key === "all" || key === "category") { setCategory("");         u.category = undefined; }
    if (key === "all" || key === "sort")     { setSort("newest");       u.sort     = undefined; }
    if (key === "all" || key === "price")    { clearPricePreset();      u.min = undefined; u.max = undefined; }
    if (key === "all" || key === "stock")    { setStock("");            u.stock    = undefined; }
    setPage(1);
    pushUrl({ ...u, page: undefined });
  };

  // Sync price changes to URL after debounce fires.
  // Skipped when the change originated from a preset click (already pushed).
  useEffect(() => {
    if (skipPriceDebounceRef.current) {
      skipPriceDebounceRef.current = false;
      return;
    }
    pushUrl({ min: dMinPrice || undefined, max: dMaxPrice || undefined, page: undefined });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dMinPrice, dMaxPrice]);

  // ── Price filter sidebar ──────────────────────────────────────────────────
  const PriceFilter = () => (
    <div>
      <p className="text-[10px] tracking-ultra uppercase text-neutral-400 mb-4">Price</p>

      {/* Preset quick-select */}
      <div className="space-y-0.5 mb-4">
        {PRICE_PRESETS.map((preset) => (
          <button
            key={preset.label}
            onClick={() => handlePricePreset(preset)}
            className={clsx(
              "block w-full text-left text-[11px] tracking-wide py-2 px-2.5 transition-all duration-200",
              pricePreset === preset.label
                ? "bg-black text-white"
                : "text-neutral-500 hover:text-black hover:bg-neutral-50"
            )}
          >
            {preset.label}
          </button>
        ))}
        {(minPrice || maxPrice) && (
          <button
            onClick={clearPricePreset}
            className="block w-full text-left text-[11px] tracking-wide py-2 px-2.5 text-neutral-300 hover:text-black transition-colors"
          >
            All prices
          </button>
        )}
      </div>

      {/* Custom range inputs */}
      <div className="border-t border-neutral-100 pt-4">
        <p className="text-[10px] tracking-ultra uppercase text-neutral-300 mb-2.5">Custom</p>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => handleMinPrice(e.target.value)}
            className="w-full px-2 py-1.5 text-xs border-b border-neutral-200
                       focus:border-black focus:outline-none bg-transparent
                       placeholder:text-neutral-300 tracking-wide transition-colors duration-200"
          />
          <span className="text-neutral-300 text-xs flex-shrink-0">—</span>
          <input
            type="number"
            min="0"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => handleMaxPrice(e.target.value)}
            className="w-full px-2 py-1.5 text-xs border-b border-neutral-200
                       focus:border-black focus:outline-none bg-transparent
                       placeholder:text-neutral-300 tracking-wide transition-colors duration-200"
          />
        </div>
        <p className="text-[9px] text-neutral-300 tracking-widest uppercase mt-2 text-right">LYD</p>
      </div>
    </div>
  );

  // ── Stock filter sidebar ──────────────────────────────────────────────────
  const StockFilter = () => (
    <div>
      <p className="text-[10px] tracking-ultra uppercase text-neutral-400 mb-4">Availability</p>
      <div className="space-y-0.5">
        {STOCK_OPTIONS.map((o) => (
          <button
            key={o.value}
            onClick={() => handleStock(o.value)}
            className={clsx(
              "block w-full text-left text-[11px] tracking-wide py-2 px-2.5 transition-all duration-200",
              stock === o.value
                ? "bg-black text-white"
                : "text-neutral-500 hover:text-black hover:bg-neutral-50"
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10">

      {/* ── Page header ─────────────────────────────────────────────── */}
      <div className="mb-10">
        <p className="label-xs mb-3">Collection</p>
        <h1 className="font-display text-4xl md:text-5xl font-light tracking-widest uppercase">
          {category ? category.charAt(0).toUpperCase() + category.slice(1) : "All Products"}
        </h1>
      </div>

      {/* ── Search bar ──────────────────────────────────────────────── */}
      <div className="relative group mb-8">
        <Search
          size={14}
          className="absolute left-0 top-1/2 -translate-y-1/2 text-neutral-300 group-focus-within:text-black transition-colors pointer-events-none"
        />
        <input
          type="text"
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Search products, brands…"
          className="w-full pl-6 pr-8 py-2.5 border-b border-neutral-200 bg-transparent text-sm tracking-wide placeholder:text-neutral-300 focus:outline-none focus:border-black transition-colors duration-300"
        />
        {search && (
          <button
            onClick={() => handleSearch("")}
            className="absolute right-0 top-1/2 -translate-y-1/2 text-neutral-300 hover:text-black transition-colors"
            aria-label="Clear search"
          >
            <X size={14} />
          </button>
        )}
        {search !== dSearch && (
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 border border-neutral-200 border-t-black rounded-full animate-spin" />
        )}
      </div>

      {/* ── Category tabs ────────────────────────────────────────────── */}
      <div className="flex gap-0 border-b border-neutral-100 mb-8 overflow-x-auto scrollbar-hide">
        <button
          onClick={() => handleCategory("")}
          className={clsx(
            "px-5 py-3.5 text-[11px] tracking-widest uppercase whitespace-nowrap transition-all duration-200 border-b-[1.5px] -mb-px",
            category === "" ? "border-black text-black" : "border-transparent text-neutral-400 hover:text-black"
          )}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat.slug}
            onClick={() => handleCategory(cat.slug)}
            className={clsx(
              "px-5 py-3.5 text-[11px] tracking-widest uppercase whitespace-nowrap transition-all duration-200 border-b-[1.5px] -mb-px",
              category === cat.slug ? "border-black text-black" : "border-transparent text-neutral-400 hover:text-black"
            )}
          >
            {cat.name}
            {cat.product_count > 0 && (
              <span className="ml-1.5 text-[10px] text-neutral-300">{cat.product_count}</span>
            )}
          </button>
        ))}
      </div>

      {/* ── Toolbar ──────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <p className="text-[11px] text-neutral-400 tracking-wide">
          {loading ? (
            <span className="inline-flex items-center gap-2">
              <span className="w-3 h-3 border border-neutral-200 border-t-neutral-500 rounded-full animate-spin inline-block" />
              Loading…
            </span>
          ) : (
            `${total} product${total !== 1 ? "s" : ""}`
          )}
        </p>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className="md:hidden flex items-center gap-1.5 text-[11px] tracking-widest uppercase text-neutral-500 hover:text-black transition-colors"
          >
            <SlidersHorizontal size={12} />
            Filters
            {(minPrice || maxPrice || stock) && <span className="w-1.5 h-1.5 rounded-full bg-black" />}
          </button>
          <select
            value={sort}
            onChange={(e) => handleSort(e.target.value)}
            className="text-[11px] tracking-wide border-b border-neutral-200 bg-transparent py-1.5 px-1
                       focus:outline-none focus:border-black cursor-pointer text-neutral-600
                       hover:text-black transition-colors duration-200"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* ── Active filter chips ──────────────────────────────────────── */}
      <ActiveFilters
        search={search}
        category={category}
        sort={sort}
        minPrice={minPrice}
        maxPrice={maxPrice}
        stock={stock}
        onClear={clearFilter}
      />

      <div className="flex gap-12">

        {/* ── Desktop sidebar ──────────────────────────────────────── */}
        <aside className="hidden md:block w-44 flex-shrink-0 space-y-10 pt-1">
          <PriceFilter />
          <div className="w-full h-px bg-neutral-100" />
          <StockFilter />
        </aside>

        {/* ── Mobile filter drawer ─────────────────────────────────── */}
        <div className={`md:hidden fixed inset-0 z-50 transition-all duration-400 ${filtersOpen ? "pointer-events-auto" : "pointer-events-none"}`}>
          <div
            className={`absolute inset-0 bg-black/30 backdrop-blur-[2px] transition-opacity duration-400 ${filtersOpen ? "opacity-100" : "opacity-0"}`}
            onClick={() => setFiltersOpen(false)}
          />
          <div className={`absolute top-0 right-0 w-72 bg-white h-full p-7 overflow-y-auto shadow-2xl
                           transition-transform duration-500 ease-reveal
                           ${filtersOpen ? "translate-x-0" : "translate-x-full"}`}>
            <div className="flex items-center justify-between mb-8">
              <p className="text-[11px] tracking-widest uppercase font-medium">Filters</p>
              <button onClick={() => setFiltersOpen(false)} className="text-neutral-400 hover:text-black transition-colors">
                <X size={17} strokeWidth={1.5} />
              </button>
            </div>
            <div className="space-y-8">
              <PriceFilter />
              <div className="w-full h-px bg-neutral-100" />
              <StockFilter />
            </div>
          </div>
        </div>

        {/* ── Product grid ─────────────────────────────────────────── */}
        <div className="flex-1 min-w-0">
          {loading ? (
            <ProductSkeleton />
          ) : products.length === 0 ? (
            <EmptyState onReset={() => clearFilter("all")} />
          ) : (
            <>
              <div className={clsx(
                "grid grid-cols-2 md:grid-cols-3 gap-x-5 gap-y-12 transition-opacity duration-300",
                isPending && "opacity-50"
              )}>
                {products.map((product, i) => (
                  <ProductCardAnimated key={product.id} product={product} priority={i < 4} />
                ))}
              </div>
              <Pagination page={page} totalPages={totalPages} onPageChange={handlePage} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Sub-components ──────────────────────────────────────────────────────────

import ProductCard from "./ProductCard";

function ProductCardAnimated({ product, priority }: { product: Product; priority?: boolean }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 60);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className={`transition-all duration-600 ease-reveal ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}>
      <ProductCard product={product} priority={priority} />
    </div>
  );
}

function ProductSkeleton() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-x-5 gap-y-12">
      {Array.from({ length: 12 }).map((_, i) => (
        <div key={i}>
          <div className="aspect-[3/4] skeleton mb-4" />
          <div className="h-2 skeleton rounded w-1/4 mb-2.5" />
          <div className="h-3 skeleton rounded w-4/5 mb-2" />
          <div className="h-2.5 skeleton rounded w-1/3" />
        </div>
      ))}
    </div>
  );
}

function EmptyState({ onReset }: { onReset: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-36 text-center">
      <div className="w-8 h-px bg-neutral-200 mx-auto mb-8" />
      <p className="text-[11px] tracking-widest uppercase text-neutral-400 mb-3">No products found</p>
      <p className="text-xs text-neutral-300 tracking-wide mb-8">
        Try adjusting your search or filters
      </p>
      <button
        onClick={onReset}
        className="btn-outline"
      >
        Clear Filters
      </button>
    </div>
  );
}
