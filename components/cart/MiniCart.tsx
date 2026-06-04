"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { X, ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CartContext";
import CartItem from "./CartItem";
import WhatsAppOrderModal from "./WhatsAppOrderModal";

interface MiniCartProps {
  open:    boolean;
  onClose: () => void;
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
      <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.126 1.532 5.859L.057 23.704a.75.75 0 00.918.918l5.84-1.476A11.945 11.945 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.907 0-3.699-.5-5.254-1.375l-.372-.215-3.878.98.998-3.882-.228-.382A9.944 9.944 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/>
    </svg>
  );
}

export default function MiniCart({ open, onClose }: MiniCartProps) {
  const { items, subtotal, count } = useCart();
  const [waOpen, setWaOpen] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    if (open) document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open, onClose]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const shipping = subtotal >= 300 ? 0 : 25;
  const total    = subtotal + shipping;

  return (
    <>
      <WhatsAppOrderModal open={waOpen} onClose={() => setWaOpen(false)} />

      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]
                    transition-opacity duration-400
                    ${open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
        onClick={onClose}
      />

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 z-50 h-full w-full max-w-[380px] bg-white
                    flex flex-col shadow-2xl
                    transition-transform duration-500 ease-reveal
                    ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-neutral-100">
          <div className="flex items-center gap-2.5">
            <ShoppingBag size={15} strokeWidth={1.5} />
            <span className="text-[11px] tracking-widest uppercase font-medium">Your Bag</span>
            {count > 0 && (
              <span className="bg-black text-white text-[9px] min-w-[18px] h-[18px]
                               flex items-center justify-center rounded-full px-1 leading-none">
                {count > 9 ? "9+" : count}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-black transition-colors p-1"
            aria-label="Close cart"
          >
            <X size={17} strokeWidth={1.5} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-3">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-5 py-20">
              <ShoppingBag size={36} strokeWidth={1} className="text-neutral-200" />
              <div>
                <p className="text-[11px] tracking-widest uppercase text-neutral-400 mb-1">
                  Your bag is empty
                </p>
                <p className="text-xs text-neutral-300 tracking-wide">
                  Add some luxury to your life.
                </p>
              </div>
              <button
                onClick={onClose}
                className="text-[11px] tracking-widest uppercase text-neutral-500 hover:text-black
                           transition-colors border-b border-neutral-200 hover:border-black pb-px"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <div className="divide-y divide-neutral-50">
              {items.map((item) => (
                <CartItem key={item.id} item={item} compact />
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-neutral-100 px-6 py-6 space-y-5 bg-white">
            {/* Free shipping progress */}
            {subtotal < 300 && (
              <div>
                <p className="text-[10px] tracking-wide text-neutral-500 mb-2">
                  <span className="font-medium text-neutral-800">{(300 - subtotal).toFixed(0)} LYD</span>
                  {" "}away from free delivery
                </p>
                <div className="h-[2px] bg-neutral-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-black rounded-full transition-all duration-700 ease-reveal"
                    style={{ width: `${Math.min((subtotal / 300) * 100, 100)}%` }}
                  />
                </div>
              </div>
            )}

            {/* Totals */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-neutral-500 tracking-wide">
                <span>Subtotal</span>
                <span>{subtotal.toFixed(0)} LYD</span>
              </div>
              <div className="flex justify-between text-xs text-neutral-500 tracking-wide">
                <span>Delivery</span>
                <span className={shipping === 0 ? "text-emerald-600" : ""}>
                  {shipping === 0 ? "Free" : `${shipping} LYD`}
                </span>
              </div>
              <div className="flex justify-between pt-3 border-t border-neutral-100">
                <span className="text-[11px] tracking-widest uppercase font-medium">Total</span>
                <span className="font-display text-xl font-light tracking-widest">
                  {total.toFixed(0)} <span className="text-sm">LYD</span>
                </span>
              </div>
            </div>

            {/* CTAs */}
            <div className="space-y-2.5">
              <Link
                href="/checkout"
                onClick={onClose}
                className="block w-full text-center bg-black text-white py-4
                           text-[11px] tracking-widest uppercase
                           hover:bg-neutral-800 active:scale-[0.98]
                           transition-all duration-300"
              >
                Checkout
              </Link>
              <button
                onClick={() => { onClose(); setTimeout(() => setWaOpen(true), 350); }}
                className="w-full flex items-center justify-center gap-2.5 bg-[#25D366] text-white py-4
                           text-[11px] tracking-widest uppercase
                           hover:bg-[#1fb859] active:scale-[0.98]
                           transition-all duration-300"
              >
                <WhatsAppIcon />
                Order via WhatsApp
              </button>
              <Link
                href="/cart"
                onClick={onClose}
                className="block w-full text-center border border-neutral-200 text-neutral-500 py-3
                           text-[11px] tracking-widest uppercase
                           hover:border-black hover:text-black
                           transition-all duration-200"
              >
                View Full Cart
              </Link>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
