import type { Metadata } from "next";
import { Suspense } from "react";
import ProductsClient from "@/components/shop/ProductsClient";

export const metadata: Metadata = {
  title: "All Products",
  description: "Browse our full collection of premium beauty products.",
};

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <ProductsClient />
    </Suspense>
  );
}
