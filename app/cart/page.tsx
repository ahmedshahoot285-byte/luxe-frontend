"use client";

import { useState } from "react";
import Link from "next/link";
import { ShoppingBag, ArrowRight, Trash2 } from "lucide-react";
import { useCart } from "@/context/CartContext";
import CartItem from "@/components/cart/CartItem";
import OrderSummary from "@/components/cart/OrderSummary";
import WhatsAppOrderModal from "@/components/cart/WhatsAppOrderModal";

export default function CartPage() {
  const { items, clearCart, count, hydrated } = useCart();
  const [waOpen, setWaOpen] = useState(false);

  /* ── Loading (pre-hydration) ─────────────────────────────────── */
  if (!hydrated) {
    return (
      <div className="max-w-lg mx-auto px-4 py-32 flex justify-center">
        <div className="w-5 h-5 border border-neutral-300 border-t-black rounded-full animate-spin" />
      </div>
    );
  }

  /* ── Empty cart ──────────────────────────────────────────────── */
  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-32">
        <div className="flex flex-col items-center text-center space-y-6 max-w-sm mx-auto">
          <ShoppingBag size={44} strokeWidth={1} className="text-neutral-300" />
          <div>
            <h1 className="text-lg font-light tracking-widest uppercase mb-2">Your Bag is Empty</h1>
            <p className="text-xs text-neutral-400 tracking-wide leading-relaxed">
              Looks like you haven't added anything yet.
            </p>
          </div>
          <Link
            href="/products"
            className="flex items-center gap-2 bg-black text-white px-8 py-3.5 text-xs tracking-widest uppercase hover:bg-neutral-800 transition-colors"
          >
            Start Shopping <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    );
  }

  /* ── Filled cart ─────────────────────────────────────────────── */
  return (
    <>
      <WhatsAppOrderModal open={waOpen} onClose={() => setWaOpen(false)} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">

        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-xl font-light tracking-widest uppercase">Your Bag</h1>
            <p className="text-xs text-neutral-400 tracking-wide mt-1">
              {count} item{count !== 1 ? "s" : ""}
            </p>
          </div>
          <button
            onClick={clearCart}
            className="flex items-center gap-1.5 text-xs text-neutral-400 hover:text-black tracking-wide transition-colors"
          >
            <Trash2 size={13} />
            Clear all
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-16">

          {/* Items column */}
          <div className="lg:col-span-2">
            {/* Column labels */}
            <div className="hidden sm:grid grid-cols-[1fr_auto] gap-4 pb-3 border-b border-neutral-100 mb-2">
              <p className="text-[10px] tracking-widest uppercase text-neutral-400">Product</p>
              <p className="text-[10px] tracking-widest uppercase text-neutral-400 text-right">Total</p>
            </div>

            {/* Cart items */}
            {items.map((item) => (
              <CartItem key={item.id} item={item} />
            ))}

            {/* Continue shopping */}
            <div className="pt-6">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 text-xs tracking-widest uppercase text-neutral-400 hover:text-black transition-colors"
              >
                ← Continue Shopping
              </Link>
            </div>

            {/* Desktop WhatsApp CTA banner */}
            <div className="mt-8 hidden lg:flex items-center justify-between border border-[#25D366]/30 bg-[#25D366]/5 px-5 py-4">
              <div className="flex items-center gap-3">
                <WhatsAppIcon size={20} />
                <div>
                  <p className="text-xs font-medium tracking-wide text-neutral-800">Prefer to order via WhatsApp?</p>
                  <p className="text-[10px] text-neutral-500 tracking-wide mt-0.5">Get instant confirmation from our team</p>
                </div>
              </div>
              <button
                onClick={() => setWaOpen(true)}
                className="flex-shrink-0 bg-[#25D366] text-white px-5 py-2 text-[10px] tracking-widest uppercase hover:bg-[#20bd5a] transition-colors"
              >
                Order via WhatsApp
              </button>
            </div>
          </div>

          {/* Summary column */}
          <div className="lg:col-span-1">
            <OrderSummary showCheckoutButton showWhatsAppButton />
          </div>
        </div>

        {/* Mobile sticky bar */}
        <div className="fixed bottom-0 inset-x-0 z-20 lg:hidden bg-white border-t border-neutral-200 p-3 flex gap-2">
          <button
            onClick={() => setWaOpen(true)}
            className="flex items-center justify-center gap-1.5 flex-1 bg-[#25D366] text-white py-3.5 text-[10px] tracking-widest uppercase hover:bg-[#20bd5a] transition-colors"
          >
            <WhatsAppIcon size={13} />
            WhatsApp
          </button>
          <Link
            href="/checkout"
            className="flex items-center justify-center gap-1.5 flex-[2] bg-black text-white py-3.5 text-[10px] tracking-widest uppercase hover:bg-neutral-800 transition-colors"
          >
            Checkout <ArrowRight size={12} />
          </Link>
        </div>

        {/* Spacer for mobile sticky bar */}
        <div className="h-20 lg:hidden" />
      </div>
    </>
  );
}

function WhatsAppIcon({ size = 16 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="#25D366">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
      <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.126 1.532 5.859L.057 23.704a.75.75 0 00.918.918l5.84-1.476A11.945 11.945 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.907 0-3.699-.5-5.254-1.375l-.372-.215-3.878.98.998-3.882-.228-.382A9.944 9.944 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/>
    </svg>
  );
}
