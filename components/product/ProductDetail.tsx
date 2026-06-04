"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown, ChevronUp, Check, ShoppingBag } from "lucide-react";
import { clsx } from "clsx";
import { useCart } from "@/context/CartContext";
import ImageGallery from "./ImageGallery";
import WhatsAppButton from "./WhatsAppButton";
import RelatedProducts from "./RelatedProducts";
import Badge from "@/components/ui/Badge";

export interface ProductVariant {
  label:     string;
  price_lyd: number;
  stock?:    number;
  sku?:      string;
}

export interface DetailProduct {
  id:            string;
  slug:          string;
  name:          string;
  brand_name?:   string;
  category_name?:string;
  description?:  string;
  price_lyd:     number;
  stock_status:  "in_stock" | "low_stock" | "out_of_stock";
  is_new?:       boolean;
  images:        { url: string; alt?: string }[];
  variants:      ProductVariant[];
}

// ── Accordion ─────────────────────────────────────────────────────────────

function Accordion({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-t border-neutral-100">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center justify-between w-full py-4 text-left group"
      >
        <span className="text-[11px] tracking-widest uppercase font-medium
                          group-hover:text-neutral-600 transition-colors duration-200">
          {title}
        </span>
        <span className="text-neutral-400 transition-transform duration-300">
          {open ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
        </span>
      </button>
      <div className={`overflow-hidden transition-all duration-400 ease-reveal ${open ? "max-h-64" : "max-h-0"}`}>
        <div className="pb-5 text-xs text-neutral-500 tracking-wide leading-relaxed">
          {children}
        </div>
      </div>
    </div>
  );
}

// ── Stock indicator ────────────────────────────────────────────────────────

function StockBadge({ status }: { status: DetailProduct["stock_status"] }) {
  if (status === "in_stock")
    return <span className="text-[10px] text-emerald-600 tracking-widest uppercase flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />In Stock</span>;
  if (status === "low_stock")
    return <span className="text-[10px] text-amber-500 tracking-widest uppercase flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse inline-block" />Low Stock</span>;
  return <span className="text-[10px] text-neutral-400 tracking-widest uppercase flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-neutral-300 inline-block" />Sold Out</span>;
}

// ── Main component ─────────────────────────────────────────────────────────

export default function ProductDetail({ product }: { product: DetailProduct }) {
  const { addItem, isInCart } = useCart();

  const [selectedVariantIdx, setSelectedVariantIdx] = useState<number | null>(
    product.variants.length > 0 ? 0 : null
  );
  const [justAdded, setJustAdded] = useState(false);

  // ── Sticky bottom CTA (mobile) ───────────────────────────────────────────
  const ctaRef         = useRef<HTMLDivElement>(null);
  const [stickyOn, setStickyOn] = useState(false);

  useEffect(() => {
    const el = ctaRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => setStickyOn(!entry.isIntersecting),
      { threshold: 0 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const selectedVariant =
    selectedVariantIdx !== null ? product.variants[selectedVariantIdx] : null;

  const price =
    selectedVariant?.price_lyd
      ? Number(selectedVariant.price_lyd)
      : Number(product.price_lyd);

  const inCart     = isInCart(product.id, selectedVariant?.label);
  const outOfStock = product.stock_status === "out_of_stock";

  const handleAddToCart = () => {
    if (outOfStock || justAdded) return;
    addItem({
      product_id: product.id,
      slug:       product.slug,
      name:       product.name,
      brand:      product.brand_name ?? "",
      image:      product.images?.[0]?.url ?? "",
      price_lyd:  price,
      variant:    selectedVariant?.label,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2500);
  };

  const pageUrl = typeof window !== "undefined"
    ? window.location.href
    : `https://luxe.ly/products/${product.slug}`;

  return (
    <div>
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10">

        {/* Breadcrumb */}
        <nav className="text-[10px] tracking-widest uppercase text-neutral-400 mb-10 flex items-center gap-2">
          <a href="/" className="hover:text-black transition-colors">Home</a>
          <span className="text-neutral-200">/</span>
          <a href="/products" className="hover:text-black transition-colors">Products</a>
          {product.category_name && (
            <>
              <span className="text-neutral-200">/</span>
              <a href={`/category/${product.category_name.toLowerCase()}`}
                className="hover:text-black transition-colors">
                {product.category_name}
              </a>
            </>
          )}
          <span className="text-neutral-200">/</span>
          <span className="text-neutral-600 truncate max-w-[180px]">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-24">
          {/* Gallery */}
          <ImageGallery images={product.images} productName={product.name} />

          {/* Info */}
          <div className="lg:pt-2">

            {/* Brand + badges */}
            <div className="flex items-center justify-between mb-4">
              <p className="text-[10px] tracking-ultra uppercase text-neutral-400 font-normal">
                {product.brand_name}
              </p>
              <div className="flex gap-1.5">
                {product.is_new && <Badge>New</Badge>}
                {product.stock_status === "low_stock" && <Badge variant="outline">Low Stock</Badge>}
              </div>
            </div>

            {/* Name */}
            <h1 className="font-display text-3xl md:text-4xl font-light tracking-widest uppercase leading-tight mb-5">
              {product.name}
            </h1>

            {/* Price */}
            <div className="flex items-baseline gap-2 mb-3">
              <span className="font-display text-3xl font-light tracking-widest text-neutral-900">
                {price.toFixed(0)}
              </span>
              <span className="text-sm text-neutral-400 tracking-widest uppercase">LYD</span>
            </div>

            {/* Stock */}
            <div className="mb-8">
              <StockBadge status={product.stock_status} />
            </div>

            {/* Variants */}
            {product.variants.length > 0 && (
              <div className="mb-8">
                <p className="text-[10px] tracking-widests uppercase text-neutral-400 mb-3">
                  Size / Volume
                  {selectedVariant && (
                    <span className="ml-2 text-neutral-700 normal-case tracking-normal">
                      — {selectedVariant.label}
                    </span>
                  )}
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v, i) => {
                    const depleted = v.stock !== undefined && v.stock === 0;
                    return (
                      <button
                        key={i}
                        onClick={() => !depleted && setSelectedVariantIdx(i)}
                        disabled={depleted}
                        className={clsx(
                          "px-4 py-2.5 text-[11px] tracking-widests uppercase border transition-all duration-200",
                          selectedVariantIdx === i
                            ? "bg-black text-white border-black"
                            : depleted
                            ? "border-neutral-100 text-neutral-300 cursor-not-allowed line-through"
                            : "border-neutral-200 text-neutral-700 hover:border-black"
                        )}
                      >
                        {v.label}
                        {v.price_lyd && v.price_lyd !== product.price_lyd && (
                          <span className="block text-[9px] mt-0.5 opacity-70">
                            {Number(v.price_lyd).toFixed(0)} LYD
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* CTAs — observed by IntersectionObserver for sticky bar */}
            <div ref={ctaRef} className="space-y-3 mb-10">
              <button
                onClick={handleAddToCart}
                disabled={outOfStock}
                className={clsx(
                  "w-full flex items-center justify-center gap-3 py-4",
                  "text-[11px] tracking-widests uppercase font-medium",
                  "transition-all duration-300 active:scale-[0.99]",
                  outOfStock
                    ? "bg-neutral-100 text-neutral-400 cursor-not-allowed"
                    : justAdded
                    ? "bg-neutral-800 text-white"
                    : "bg-black text-white hover:bg-neutral-800"
                )}
              >
                {justAdded ? (
                  <><Check size={14} strokeWidth={2} /> Added to Bag</>
                ) : outOfStock ? (
                  "Out of Stock"
                ) : (
                  <><ShoppingBag size={14} strokeWidth={1.5} /> Add to Bag</>
                )}
              </button>

              <WhatsAppButton
                productName={product.name}
                variantLabel={selectedVariant?.label}
                price={price}
                productUrl={pageUrl}
              />
            </div>

            {/* Trust signals */}
            <div className="grid grid-cols-3 gap-2 mb-10 py-6 border-y border-neutral-100">
              {[
                { title: "Authentic",   desc: "100% genuine" },
                { title: "COD",         desc: "Pay on delivery" },
                { title: "Libya-wide",  desc: "All cities" },
              ].map((item) => (
                <div key={item.title} className="text-center">
                  <div className="w-4 h-px bg-neutral-200 mx-auto mb-2" />
                  <p className="text-[10px] tracking-widest uppercase font-medium">{item.title}</p>
                  <p className="text-[10px] text-neutral-400 tracking-wide mt-0.5">{item.desc}</p>
                </div>
              ))}
            </div>

            {/* Accordions */}
            {product.description && (
              <Accordion title="Description">
                <p>{product.description}</p>
              </Accordion>
            )}
            <Accordion title="How to Use">
              <p>Apply to cleansed skin. For best results, use morning and evening as part of your daily routine.</p>
            </Accordion>
            <Accordion title="Shipping & Delivery">
              <p>Cash on delivery across all Libyan cities. Standard delivery 3–7 business days.</p>
              <p className="mt-2">Free delivery on orders over 300 LYD.</p>
            </Accordion>
            <Accordion title="Returns">
              <p>Returns accepted for damaged items — free of charge. Contact via WhatsApp to initiate a return.</p>
            </Accordion>
          </div>
        </div>
      </div>

      {/* ── Sticky mobile CTA ─────────────────────────────────────────────── */}
      {/* Slides up from bottom once the in-page CTA scrolls out of view      */}
      <div
        className={`
          fixed bottom-0 inset-x-0 z-20 lg:hidden
          bg-white border-t border-neutral-200
          transition-transform duration-300 ease-reveal
          ${stickyOn ? "translate-y-0" : "translate-y-full"}
        `}
        style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}
      >
        <div className="flex items-stretch gap-0 px-4 pt-3 pb-1">
          {/* Price column */}
          <div className="flex flex-col justify-center pr-4 border-r border-neutral-100 mr-4 min-w-[60px]">
            <span className="font-display text-xl font-light tracking-widest leading-none">
              {price.toFixed(0)}
            </span>
            <span className="text-[9px] text-neutral-400 tracking-ultra uppercase mt-0.5">LYD</span>
          </div>

          {/* Add to Bag */}
          <button
            onClick={handleAddToCart}
            disabled={outOfStock}
            className={`
              flex-1 flex items-center justify-center gap-2 py-3.5
              text-[11px] tracking-widests uppercase font-medium
              transition-all duration-300 active:scale-[0.98]
              ${outOfStock
                ? "bg-neutral-100 text-neutral-400 cursor-not-allowed"
                : justAdded
                ? "bg-neutral-800 text-white"
                : "bg-black text-white"}
            `}
          >
            {justAdded ? (
              <><Check size={13} strokeWidth={2} /> Added</>
            ) : outOfStock ? (
              "Sold Out"
            ) : (
              <><ShoppingBag size={13} strokeWidth={1.5} /> Add to Bag</>
            )}
          </button>

          {/* WhatsApp icon button */}
          {!outOfStock && (
            <button
              onClick={() => {
                const parts = [
                  "مرحباً، أريد طلب هذا المنتج 🛍️",
                  "",
                  `*المنتج:* ${product.name}`,
                  selectedVariant ? `*الحجم/النوع:* ${selectedVariant.label}` : "",
                  `*السعر:* ${price.toFixed(0)} د.ل`,
                ].filter(Boolean).join("\n");
                const num = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "218910000000";
                window.open(`https://wa.me/${num}?text=${encodeURIComponent(parts)}`, "_blank", "noopener,noreferrer");
              }}
              aria-label="Order via WhatsApp"
              className="ml-2 w-12 h-full flex items-center justify-center bg-[#25D366] text-white
                         hover:bg-[#20bd5a] active:scale-[0.98] transition-all duration-300 flex-shrink-0"
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
                <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.126 1.532 5.859L.057 23.704a.75.75 0 00.918.918l5.84-1.476A11.945 11.945 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.907 0-3.699-.5-5.254-1.375l-.372-.215-3.878.98.998-3.882-.228-.382A9.944 9.944 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/>
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Spacer so sticky bar doesn't obscure the Related section on mobile */}
      <div className="h-20 lg:hidden" />

      {/* Related */}
      <section className="border-t border-neutral-100 py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="text-center mb-14">
            <p className="label-xs mb-3">You May Also Like</p>
            <h2 className="font-display text-3xl font-light tracking-widest uppercase">
              Related Products
            </h2>
          </div>
          <RelatedProducts
            currentId={product.id}
            categoryName={product.category_name ?? ""}
          />
        </div>
      </section>
    </div>
  );
}
