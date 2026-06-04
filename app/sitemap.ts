import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

// ── Static routes ─────────────────────────────────────────────────────────

const STATIC_PAGES: MetadataRoute.Sitemap = [
  { url: SITE_URL,                       priority: 1.0,  changeFrequency: "daily"   },
  { url: `${SITE_URL}/products`,         priority: 0.9,  changeFrequency: "daily"   },
  { url: `${SITE_URL}/category/skincare`,priority: 0.8,  changeFrequency: "daily"   },
  { url: `${SITE_URL}/category/makeup`,  priority: 0.8,  changeFrequency: "daily"   },
  { url: `${SITE_URL}/category/fragrance`,priority:0.8,  changeFrequency: "daily"   },
  { url: `${SITE_URL}/category/haircare`,priority: 0.8,  changeFrequency: "daily"   },
  { url: `${SITE_URL}/about`,            priority: 0.5,  changeFrequency: "monthly" },
  { url: `${SITE_URL}/shipping`,         priority: 0.5,  changeFrequency: "monthly" },
  { url: `${SITE_URL}/returns`,          priority: 0.4,  changeFrequency: "monthly" },
  { url: `${SITE_URL}/contact`,          priority: 0.4,  changeFrequency: "monthly" },
];

// ── Fetch all active product slugs ────────────────────────────────────────

interface ProductRow { slug: string; updated_at: string }

async function getProductSlugs(): Promise<ProductRow[]> {
  try {
    // Pull all pages (up to 10k products — adequate for this scale)
    const res = await fetch(
      `${API}/api/products?limit=1000&is_active=true`,
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) return [];
    const json = await res.json();
    return (json.data ?? []) as ProductRow[];
  } catch {
    return [];
  }
}

// ── Sitemap export ────────────────────────────────────────────────────────

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProductSlugs();

  const productUrls: MetadataRoute.Sitemap = products.map((p) => ({
    url:             `${SITE_URL}/products/${p.slug}`,
    lastModified:    p.updated_at ? new Date(p.updated_at) : new Date(),
    priority:        0.7,
    changeFrequency: "weekly" as const,
  }));

  return [...STATIC_PAGES, ...productUrls];
}
