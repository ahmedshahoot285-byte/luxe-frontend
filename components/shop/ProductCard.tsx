"use client";

import Link from "next/link";
import Image from "next/image";
import Badge from "@/components/ui/Badge";

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  price_lyd: number;
  image: string;
  category: string;
  is_new?: boolean;
  stock_status: "in_stock" | "low_stock" | "out_of_stock";
}

const BLUR_DATA_URL =
  "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMyIgaGVpZ2h0PSI0IiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxyZWN0IHdpZHRoPSIzIiBoZWlnaHQ9IjQiIGZpbGw9IiNmNWY1ZjUiLz48L3N2Zz4=";

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

export default function ProductCard({ product, priority = false }: ProductCardProps) {
  const outOfStock = product.stock_status === "out_of_stock";

  return (
    <Link href={`/products/${product.slug}`} className="group block">
      {/* ── Image ─────────────────────────────────────────────────── */}
      <div className={`relative aspect-[3/4] overflow-hidden mb-4 bg-neutral-50 ${outOfStock ? "opacity-70" : ""}`}>
        <Image
          src={product.image}
          alt={product.name}
          fill
          className="object-cover transition-transform duration-700 ease-luxury group-hover:scale-[1.06]"
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          priority={priority}
          placeholder="blur"
          blurDataURL={BLUR_DATA_URL}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src =
              "https://placehold.co/400x533/f5f5f5/cccccc?text=LUXE";
          }}
        />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.is_new && <Badge variant="default">New</Badge>}
          {product.stock_status === "low_stock" && (
            <Badge variant="outline">Low Stock</Badge>
          )}
          {outOfStock && <Badge variant="sale">Sold Out</Badge>}
        </div>

        {/* Quick view overlay — desktop hover only */}
        <div className="hidden sm:block absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0
                         transition-transform duration-400 ease-reveal
                         bg-black/90 text-white text-center py-3.5
                         text-[10px] tracking-mega uppercase">
          View Product
        </div>
      </div>

      {/* ── Info ──────────────────────────────────────────────────── */}
      <div className="space-y-1.5 px-0.5">
        <p className="text-[10px] tracking-ultra uppercase text-neutral-400 font-normal">
          {product.brand}
        </p>
        <p className="text-sm font-normal tracking-wide text-neutral-900 line-clamp-2 leading-snug
                       group-hover:text-black transition-colors duration-200">
          {product.name}
        </p>
        <div className="flex items-center justify-between pt-0.5">
          <p className="text-sm font-light tracking-widest text-neutral-700">
            {product.price_lyd.toFixed(0)} <span className="text-[10px]">LYD</span>
          </p>
          {/* Hover underline */}
          <span className="text-[9px] tracking-widest uppercase text-neutral-300
                            opacity-0 group-hover:opacity-100 transition-opacity duration-300
                            translate-x-1 group-hover:translate-x-0 inline-block transition-transform">
            Shop →
          </span>
        </div>
      </div>
    </Link>
  );
}
