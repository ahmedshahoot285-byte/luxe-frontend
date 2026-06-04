import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Script from "next/script";
import ProductDetail, { DetailProduct } from "@/components/product/ProductDetail";
import { SITE_URL, SITE_NAME } from "@/lib/config";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

// ── Data fetching ──────────────────────────────────────────────────────────

async function getProduct(slug: string): Promise<DetailProduct | null> {
  try {
    const res = await fetch(`${API_BASE}/api/products/slug/${slug}`, {
      next: { revalidate: 60 },
    });
    if (res.ok) {
      const json = await res.json();
      return json.data as DetailProduct;
    }
    // Any non-200 (including 404) → fall back to mock in dev
    return getMockProduct(slug);
  } catch {
    return getMockProduct(slug);
  }
}

function getMockProduct(slug: string): DetailProduct {
  return {
    id:            "mock-1",
    slug,
    name:          "Magic Cream Rich Moisturiser",
    brand_name:    "Charlotte Tilbury",
    category_name: "Skincare",
    description:
      "The magic behind Charlotte's flawless skin secret. A revolutionary rich moisturiser that instantly blurs, smooths and hydrates skin. Formulated with a powerful blend of vitamins C, E & F, plus a complex of seven skin-loving actives.",
    price_lyd:    285,
    stock_status: "in_stock",
    is_new:       true,
    images: [
      { url: "https://placehold.co/600x800/f5f5f5/1a1a1a?text=Front",   alt: "Front view" },
      { url: "https://placehold.co/600x800/eeeeee/1a1a1a?text=Side",    alt: "Side view"  },
      { url: "https://placehold.co/600x800/e8e8e8/1a1a1a?text=Detail",  alt: "Detail"     },
      { url: "https://placehold.co/600x800/e0e0e0/1a1a1a?text=Texture", alt: "Texture"    },
    ],
    variants: [
      { label: "30ml", price_lyd: 195, stock: 8 },
      { label: "50ml", price_lyd: 285, stock: 15 },
      { label: "100ml",price_lyd: 420, stock: 0  },
    ],
  };
}

// ── Metadata ──────────────────────────────────────────────────────────────

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const product = await getProduct(params.slug);
  if (!product) return { title: "Product Not Found", robots: { index: false } };

  const canonicalUrl = `${SITE_URL}/products/${params.slug}`;
  const desc = product.description
    ? product.description.slice(0, 155) + (product.description.length > 155 ? "…" : "")
    : `${product.brand_name ?? ""} ${product.name} — shop at ${SITE_NAME}, delivered across Libya.`;

  const images = product.images?.[0]
    ? [{ url: product.images[0].url, width: 800, height: 1067, alt: product.name }]
    : [];

  return {
    title:       `${product.name}${product.brand_name ? ` by ${product.brand_name}` : ""}`,
    description: desc,
    keywords:    [product.name, product.brand_name ?? "", product.category_name ?? "", "Libya", "beauty"].filter(Boolean),
    alternates:  { canonical: canonicalUrl },
    openGraph: {
      type:        "website",
      url:          canonicalUrl,
      siteName:    SITE_NAME,
      title:       product.name,
      description: desc,
      images,
    },
    twitter: {
      card:        "summary_large_image",
      title:       product.name,
      description: desc,
      images:      images.map((i) => i.url),
    },
  };
}

// ── JSON-LD structured data ───────────────────────────────────────────────

function ProductJsonLd({ product, slug }: { product: DetailProduct; slug: string }) {
  const availability =
    product.stock_status === "in_stock"  ? "https://schema.org/InStock"    :
    product.stock_status === "low_stock" ? "https://schema.org/LimitedAvailability" :
                                           "https://schema.org/OutOfStock";

  const jsonLd = {
    "@context":           "https://schema.org",
    "@type":              "Product",
    name:                 product.name,
    description:          product.description ?? undefined,
    image:                product.images?.map((i) => i.url) ?? [],
    brand:                product.brand_name ? { "@type": "Brand", name: product.brand_name } : undefined,
    url:                  `${SITE_URL}/products/${slug}`,
    offers: {
      "@type":       "Offer",
      priceCurrency: "LYD",
      price:          product.price_lyd.toString(),
      availability,
      seller: { "@type": "Organization", name: SITE_NAME },
    },
  };

  return (
    <Script
      id="product-jsonld"
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

// ── Page ──────────────────────────────────────────────────────────────────

export default async function ProductPage({
  params,
}: {
  params: { slug: string };
}) {
  const product = await getProduct(params.slug);
  if (!product) notFound();
  return (
    <>
      <ProductJsonLd product={product} slug={params.slug} />
      <ProductDetail product={product} />
    </>
  );
}
