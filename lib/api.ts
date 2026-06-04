const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

// ── Categories ─────────────────────────────────────────────────────────────

export interface ApiCategory {
  id: string;
  name: string;
  slug: string;
  product_count: number;
}

export interface CategoriesResponse {
  success: boolean;
  data: ApiCategory[];
}

export async function fetchCategories(): Promise<CategoriesResponse> {
  try {
    const res = await fetch(`${API_BASE}/api/categories`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) throw new Error("API error");
    return res.json();
  } catch {
    return {
      success: true,
      data: [
        { id: "skincare",  name: "Skincare",  slug: "skincare",  product_count: 0 },
        { id: "makeup",    name: "Makeup",    slug: "makeup",    product_count: 0 },
        { id: "fragrance", name: "Fragrance", slug: "fragrance", product_count: 0 },
        { id: "haircare",  name: "Haircare",  slug: "haircare",  product_count: 0 },
      ],
    };
  }
}

// ── Products ───────────────────────────────────────────────────────────────

export interface ApiProduct {
  id: string;
  slug: string;
  name: string;
  brand_name?: string;
  category_name?: string;
  category_id?: string;
  price_lyd: number;
  images: { url: string; alt?: string }[];
  stock_status: "in_stock" | "low_stock" | "out_of_stock";
  is_new: boolean;
  is_featured: boolean;
}

export interface ProductsResponse {
  success: boolean;
  data: ApiProduct[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

export interface FetchProductsParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;      // category slug e.g. "skincare"
  brand?: string;
  sort?: string;
  min_price?: number;
  max_price?: number;
  stock_status?: string;  // "in_stock" | "low_stock"
  featured?: boolean;
}

export async function fetchProducts(
  params: FetchProductsParams = {}
): Promise<ProductsResponse> {
  const qs = new URLSearchParams();
  if (params.page)         qs.set("page",         String(params.page));
  if (params.limit)        qs.set("limit",         String(params.limit));
  if (params.search)       qs.set("search",        params.search);
  if (params.category)     qs.set("category",      params.category);
  if (params.sort)         qs.set("sort",          params.sort);
  if (params.min_price)    qs.set("min_price",     String(params.min_price));
  if (params.max_price)    qs.set("max_price",     String(params.max_price));
  if (params.stock_status) qs.set("stock_status",  params.stock_status);
  if (params.featured)     qs.set("featured",      "true");

  try {
    const res = await fetch(`${API_BASE}/api/products?${qs}`, {
      cache: "no-store",   // always fresh in client components
    });
    if (!res.ok) throw new Error("API error");
    return res.json();
  } catch {
    return getMockProducts(params);
  }
}

// ── Mock fallback ──────────────────────────────────────────────────────────

const BRANDS     = ["Charlotte Tilbury", "NARS", "Dior", "YSL", "Fenty", "La Mer", "Kiehl's"];
const CAT_NAMES  = ["Skincare", "Makeup", "Fragrance", "Haircare"];
const CAT_SLUGS  = ["skincare", "makeup", "fragrance", "haircare"];
const PROD_NAMES = [
  "Magic Cream Rich Moisturiser", "Radiant Foundation", "Touche Éclat",
  "Black Opium EDP", "Vitamin C Serum", "Pillow Talk Lip",
  "Sauvage EDP 100ml", "Backstage Palette", "La Mer Moisturiser",
  "Clearly Corrective Serum", "Lip Comfort Oil", "Matte Velvet Skin",
];

function getMockProducts(params: FetchProductsParams): ProductsResponse {
  const page  = params.page  ?? 1;
  const limit = params.limit ?? 12;
  const total = 48;

  let products: ApiProduct[] = Array.from({ length: total }, (_, i) => ({
    id:            String(i + 1),
    slug:          `product-${i + 1}`,
    name:          PROD_NAMES[i % PROD_NAMES.length],
    brand_name:    BRANDS[i % BRANDS.length],
    category_name: CAT_NAMES[i % CAT_NAMES.length],
    category_id:   CAT_SLUGS[i % CAT_SLUGS.length],
    price_lyd:     [145, 175, 195, 285, 390, 420][i % 6],
    images:        [{ url: "https://placehold.co/400x533/f5f5f5/1a1a1a?text=Product", alt: "Product" }],
    stock_status:  (["in_stock", "in_stock", "in_stock", "low_stock", "out_of_stock"][i % 5]) as ApiProduct["stock_status"],
    is_new:        i < 6,
    is_featured:   i < 4,
  }));

  if (params.search) {
    const q = params.search.toLowerCase();
    products = products.filter(
      (p) => p.name.toLowerCase().includes(q) || p.brand_name?.toLowerCase().includes(q)
    );
  }
  if (params.category) {
    products = products.filter((p) => p.category_id === params.category);
  }
  if (params.stock_status) {
    products = products.filter((p) => p.stock_status === params.stock_status);
  }
  if (params.min_price) products = products.filter((p) => p.price_lyd >= params.min_price!);
  if (params.max_price) products = products.filter((p) => p.price_lyd <= params.max_price!);

  if (params.sort === "price_asc")  products.sort((a, b) => a.price_lyd - b.price_lyd);
  if (params.sort === "price_desc") products.sort((a, b) => b.price_lyd - a.price_lyd);
  if (params.sort === "name_asc")   products.sort((a, b) => a.name.localeCompare(b.name));

  const filteredTotal = products.length;
  const paged = products.slice((page - 1) * limit, page * limit);

  return {
    success: true,
    data: paged,
    pagination: { total: filteredTotal, page, limit, pages: Math.ceil(filteredTotal / limit) },
  };
}
