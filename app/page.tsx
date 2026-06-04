import Link from "next/link";
import ProductGrid from "@/components/shop/ProductGrid";
import { Product } from "@/components/shop/ProductCard";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

async function getFeaturedProducts(): Promise<Product[]> {
  try {
    const res = await fetch(
      `${API}/api/products?limit=8&is_active=true`,
      { next: { revalidate: 300 } }   // revalidate every 5 min
    );
    if (!res.ok) return [];
    const json = await res.json();
    return (json.data ?? []).map((p: Record<string, unknown>) => ({
      id:           p.id as string,
      slug:         p.slug as string,
      name:         p.name as string,
      brand:        (p.brand as string) ?? "",
      price_lyd:    Number(p.price_lyd),
      image:        Array.isArray(p.images) && p.images.length > 0
                      ? (p.images[0] as string)
                      : "",
      category:     (p.category_slug as string) ?? "",
      is_new:       Boolean(p.is_new),
      stock_status: (p.stock_status as string) ?? "in_stock",
    }));
  } catch {
    return [];
  }
}

const CATEGORIES = [
  { label: "Skincare",  slug: "skincare",  desc: "Serums, moisturisers & treatments" },
  { label: "Makeup",    slug: "makeup",    desc: "Foundation, lips & eyes" },
  { label: "Fragrance", slug: "fragrance", desc: "Perfumes & body mists" },
  { label: "Haircare",  slug: "haircare",  desc: "Masks, oils & stylers" },
];

const USP = [
  {
    title: "100% Authentic",
    desc: "Every product sourced directly from Sephora Turkey. Certificate of authenticity on request.",
  },
  {
    title: "Cash on Delivery",
    desc: "No prepayment. Pay when your order arrives at your door.",
  },
  {
    title: "Libya-Wide Delivery",
    desc: "We deliver to every city across Libya within 3–7 business days.",
  },
];

export default async function HomePage() {
  const featuredProducts = await getFeaturedProducts();
  return (
    <div className="overflow-hidden">

      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section className="relative h-[72vh] sm:h-[92vh] min-h-[520px] bg-neutral-950 flex items-center justify-center overflow-hidden">
        {/* Background texture */}
        <div className="absolute inset-0 bg-gradient-to-b from-neutral-900 via-black to-neutral-950" />

        {/* Decorative lines */}
        <div className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 60px, white 60px, white 61px)",
          }}
        />

        {/* Content */}
        <div className="relative z-10 text-center px-6 max-w-3xl mx-auto">
          <p className="opacity-start animate-fade-in delay-200 label-xs text-neutral-500 mb-6 flex items-center justify-center gap-3">
            <span className="inline-block w-8 h-px bg-gold" />
            New Collection 2025
            <span className="inline-block w-8 h-px bg-gold" />
          </p>

          <h1 className="opacity-start animate-fade-up delay-300
                         font-display text-4xl sm:text-5xl md:text-7xl font-light tracking-widest text-white uppercase leading-[1.1] mb-6 sm:mb-8">
            Luxury Beauty<br />
            <span className="italic font-light text-neutral-400">Curated for You</span>
          </h1>

          <p className="opacity-start animate-fade-up delay-400
                        text-xs text-neutral-500 tracking-widest leading-relaxed mb-8 sm:mb-12 max-w-sm mx-auto">
            Premium cosmetics from the world&apos;s finest brands.<br />
            Delivered across Libya.
          </p>

          <div className="opacity-start animate-fade-up delay-500 flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/products" className="btn-primary">
              Shop the Collection
            </Link>
            <Link href="/category/fragrance"
              className="border border-white/20 text-white px-8 py-3.5 text-[11px] tracking-widest uppercase
                         hover:bg-white hover:text-black active:scale-[0.98]
                         transition-all duration-300">
              Explore Fragrance
            </Link>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-30">
          <span className="text-[9px] tracking-mega uppercase text-white">Scroll</span>
          <div className="w-px h-10 bg-white origin-top animate-[scaleY_1.5s_ease-in-out_infinite]" />
        </div>
      </section>

      {/* ── Category grid ─────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-24">
        <div className="text-center mb-14">
          <p className="label-xs mb-3">Explore</p>
          <h2 className="font-display text-4xl md:text-5xl font-light tracking-widest uppercase">
            Shop by Category
          </h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {CATEGORIES.map((cat, i) => (
            <Link
              key={cat.slug}
              href={`/category/${cat.slug}`}
              className="group relative aspect-[3/4] bg-neutral-50 overflow-hidden"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              {/* Image placeholder with gradient */}
              <div
                className="absolute inset-0 bg-cover bg-center img-zoom
                           transition-all duration-700"
                style={{
                  backgroundImage: `url('https://placehold.co/300x400/f0ede8/888?text=${cat.label}')`,
                }}
              />
              {/* Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent
                              opacity-60 group-hover:opacity-80 transition-opacity duration-500" />

              {/* Text */}
              <div className="absolute bottom-0 inset-x-0 p-5 transform translate-y-1 group-hover:translate-y-0 transition-transform duration-400">
                <p className="text-white text-[11px] font-medium tracking-ultra uppercase mb-1">
                  {cat.label}
                </p>
                <p className="text-white/60 text-[10px] tracking-wide leading-relaxed
                               max-h-0 group-hover:max-h-8 overflow-hidden transition-all duration-400">
                  {cat.desc}
                </p>
              </div>

              {/* Corner arrow */}
              <div className="absolute top-4 right-4 w-7 h-7 border border-white/30 flex items-center justify-center
                               opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0">
                <span className="text-white text-xs">→</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Featured Products ─────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-24">
        <div className="flex items-end justify-between mb-14">
          <div>
            <p className="label-xs mb-3">Handpicked</p>
            <h2 className="font-display text-4xl md:text-5xl font-light tracking-widest uppercase">
              Featured
            </h2>
          </div>
          <Link
            href="/products"
            className="hidden sm:flex items-center gap-2 text-[11px] tracking-widest uppercase
                       text-neutral-400 hover:text-black transition-colors duration-200 link-luxury"
          >
            View All
          </Link>
        </div>
        <ProductGrid products={featuredProducts} columns={4} />
      </section>

      {/* ── USP strip ─────────────────────────────────────────────── */}
      <section className="bg-neutral-950 text-white py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/10">
            {USP.map((item) => (
              <div key={item.title} className="text-center px-10 py-10 md:py-0">
                <div className="w-5 h-px bg-gold mx-auto mb-5" />
                <p className="text-[11px] tracking-widest uppercase font-medium mb-3">{item.title}</p>
                <p className="text-xs text-neutral-500 tracking-wide leading-relaxed max-w-xs mx-auto">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── New Arrivals ──────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-24">
        <div className="text-center mb-14">
          <p className="label-xs mb-3">Just In</p>
          <h2 className="font-display text-4xl md:text-5xl font-light tracking-widest uppercase">
            New Arrivals
          </h2>
        </div>
        <ProductGrid products={featuredProducts.filter((p) => p.is_new)} columns={4} />
        <div className="text-center mt-12">
          <Link href="/products" className="btn-outline inline-block">
            View All Products
          </Link>
        </div>
      </section>

      {/* ── Editorial banner ──────────────────────────────────────── */}
      <section className="relative h-[50vh] min-h-[380px] bg-neutral-100 overflow-hidden flex items-center justify-center mb-0">
        <div className="absolute inset-0 bg-gradient-to-r from-white via-transparent to-white z-10" />
        <div className="relative z-20 text-center px-6">
          <p className="label-xs mb-4">Sephora Turkey · Curated for Libya</p>
          <h2 className="font-display text-4xl md:text-6xl font-light tracking-widest uppercase mb-6">
            Discover Your<br />
            <span className="italic text-neutral-400">Signature Scent</span>
          </h2>
          <Link href="/category/fragrance" className="btn-primary inline-block">
            Shop Fragrance
          </Link>
        </div>
      </section>
    </div>
  );
}
