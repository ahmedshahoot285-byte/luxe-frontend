"use client";

import { useEffect, useState } from "react";
import ProductGrid from "@/components/shop/ProductGrid";
import { Product } from "@/components/shop/ProductCard";
import { fetchProducts } from "@/lib/api";

interface RelatedProductsProps {
  currentId:    string;
  categoryName: string;
}

export default function RelatedProducts({ currentId, categoryName }: RelatedProductsProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    fetchProducts({ limit: 5 })
      .then((res) => {
        const related = res.data
          .filter((p) => p.id !== currentId)
          .slice(0, 4)
          .map((p) => ({
            id:           p.id,
            slug:         p.slug,
            name:         p.name,
            brand:        p.brand_name ?? "",
            price_lyd:    Number(p.price_lyd),
            image:        p.images?.[0]?.url ?? "https://placehold.co/400x533/f5f5f5/1a1a1a?text=Product",
            category:     p.category_name ?? "",
            is_new:       p.is_new,
            stock_status: p.stock_status,
          }));
        setProducts(related);
      })
      .finally(() => setLoading(false));
  }, [currentId]);

  if (loading) return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="animate-pulse">
          <div className="aspect-[3/4] bg-neutral-100 mb-3" />
          <div className="h-2 bg-neutral-100 rounded w-1/2 mb-2" />
          <div className="h-3 bg-neutral-100 rounded w-3/4" />
        </div>
      ))}
    </div>
  );

  if (products.length === 0) return null;

  return <ProductGrid products={products} columns={4} />;
}
