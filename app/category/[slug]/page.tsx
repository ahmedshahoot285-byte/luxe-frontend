import type { Metadata } from "next";
import { Suspense } from "react";
import ProductsClient from "@/components/shop/ProductsClient";
import { SITE_URL, SITE_NAME } from "@/lib/config";

interface Props { params: { slug: string } }

// Per-category copy for richer meta descriptions
const CATEGORY_META: Record<string, { title: string; description: string; keywords: string[] }> = {
  skincare: {
    title:       "Skincare",
    description: "Shop premium skincare from Charlotte Tilbury, Drunk Elephant, La Mer and more. Serums, moisturisers, eye creams — delivered across Libya.",
    keywords:    ["skincare Libya", "moisturiser Libya", "serum Libya", "anti-aging Libya"],
  },
  makeup: {
    title:       "Makeup",
    description: "Discover luxury makeup from NARS, YSL Beauty, Charlotte Tilbury and more. Foundation, lipstick, mascara — delivered to your door in Libya.",
    keywords:    ["makeup Libya", "foundation Libya", "lipstick Libya", "mascara Libya"],
  },
  fragrance: {
    title:       "Fragrance",
    description: "Explore premium fragrances from Dior, Chanel, Maison Margiela and more. Eau de Parfum and Eau de Toilette delivered across Libya.",
    keywords:    ["perfume Libya", "fragrance Libya", "Dior Libya", "Chanel Libya"],
  },
  haircare: {
    title:       "Haircare",
    description: "Shop professional haircare from Kérastase, Olaplex, Moroccanoil and more. Hair masks, oils and treatments delivered across Libya.",
    keywords:    ["haircare Libya", "hair mask Libya", "Olaplex Libya", "Kerastase Libya"],
  },
};

function getMeta(slug: string) {
  if (CATEGORY_META[slug]) return CATEGORY_META[slug];
  const name = slug.charAt(0).toUpperCase() + slug.slice(1);
  return {
    title:       name,
    description: `Shop ${name} products from top luxury brands, delivered across Libya with cash on delivery.`,
    keywords:    [`${slug} Libya`, `buy ${slug} Libya`],
  };
}

export function generateMetadata({ params }: Props): Metadata {
  const meta         = getMeta(params.slug);
  const canonicalUrl = `${SITE_URL}/category/${params.slug}`;

  return {
    title:       meta.title,
    description: meta.description,
    keywords:    [...meta.keywords, "Libya beauty", "cash on delivery"],
    alternates:  { canonical: canonicalUrl },
    openGraph: {
      type:        "website",
      url:          canonicalUrl,
      siteName:    SITE_NAME,
      title:       `${meta.title} | ${SITE_NAME}`,
      description: meta.description,
    },
    twitter: {
      card:        "summary",
      title:       `${meta.title} | ${SITE_NAME}`,
      description: meta.description,
    },
  };
}

export default function CategoryPage({ params }: Props) {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <ProductsClient initialCategory={params.slug} />
    </Suspense>
  );
}
