"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { Tag } from "lucide-react";
import WhatsAppOrderModal from "./WhatsAppOrderModal";

const FREE_SHIPPING_THRESHOLD = 300;

interface OrderSummaryProps {
  showCheckoutButton?: boolean;
  showWhatsAppButton?: boolean;
}

export default function OrderSummary({
  showCheckoutButton = true,
  showWhatsAppButton = false,
}: OrderSummaryProps) {
  const { items, subtotal, count } = useCart();
  const [modalOpen, setModalOpen]  = useState(false);

  const shipping  = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 25;
  const total     = subtotal + shipping;
  const remaining = FREE_SHIPPING_THRESHOLD - subtotal;

  return (
    <>
      <WhatsAppOrderModal open={modalOpen} onClose={() => setModalOpen(false)} />

      <div className="bg-neutral-50 p-6 space-y-5 sticky top-24">
        <h2 className="text-xs tracking-widest uppercase font-medium">Order Summary</h2>

        {/* Line items */}
        <div className="space-y-2.5 text-xs text-neutral-600 tracking-wide">
          {items.map((item) => (
            <div key={item.id} className="flex justify-between gap-3">
              <span className="truncate max-w-[180px]">
                {item.name}
                {item.variant && <span className="text-neutral-400 ml-1">({item.variant})</span>}
                {item.quantity > 1 && <span className="text-neutral-400 ml-1">×{item.quantity}</span>}
              </span>
              <span className="flex-shrink-0">{(item.price_lyd * item.quantity).toFixed(0)} LYD</span>
            </div>
          ))}
        </div>

        {/* Divider */}
        <div className="border-t border-neutral-200 pt-4 space-y-2.5">
          <div className="flex justify-between text-xs text-neutral-600 tracking-wide">
            <span>Subtotal ({count} item{count !== 1 ? "s" : ""})</span>
            <span>{subtotal.toFixed(0)} LYD</span>
          </div>
          <div className="flex justify-between text-xs text-neutral-600 tracking-wide">
            <span>Delivery</span>
            <span>{shipping === 0 ? <span className="text-emerald-600">Free</span> : `${shipping} LYD`}</span>
          </div>
        </div>

        {/* Free shipping progress */}
        {shipping > 0 && remaining > 0 && (
          <div className="bg-white border border-neutral-200 px-3 py-2.5">
            <div className="flex items-center gap-2 mb-2">
              <Tag size={11} className="text-neutral-400" />
              <p className="text-[10px] tracking-wide text-neutral-500">
                Add <span className="font-medium text-neutral-800">{remaining.toFixed(0)} LYD</span> more for free delivery
              </p>
            </div>
            <div className="h-0.5 bg-neutral-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-black transition-all duration-500"
                style={{ width: `${Math.min((subtotal / FREE_SHIPPING_THRESHOLD) * 100, 100)}%` }}
              />
            </div>
          </div>
        )}

        {/* Total */}
        <div className="border-t border-neutral-200 pt-4 flex justify-between items-baseline">
          <span className="text-xs tracking-widest uppercase font-medium">Total</span>
          <span className="text-lg font-light tracking-widest">{total.toFixed(0)} LYD</span>
        </div>

        <p className="text-[10px] text-center text-neutral-400 tracking-widest uppercase">
          Cash on delivery only
        </p>

        {/* Buttons */}
        {showCheckoutButton && (
          <Link
            href="/checkout"
            className="block w-full text-center bg-black text-white py-4 text-xs tracking-widest uppercase hover:bg-neutral-800 transition-colors"
          >
            Proceed to Checkout
          </Link>
        )}

        {showWhatsAppButton && (
          <button
            onClick={() => setModalOpen(true)}
            className="w-full flex items-center justify-center gap-2 bg-[#25D366] text-white py-4 text-xs tracking-widest uppercase hover:bg-[#20bd5a] transition-colors"
          >
            <WhatsAppIcon size={14} />
            Order via WhatsApp
          </button>
        )}
      </div>
    </>
  );
}

function WhatsAppIcon({ size = 16 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
      <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.126 1.532 5.859L.057 23.704a.75.75 0 00.918.918l5.84-1.476A11.945 11.945 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.907 0-3.699-.5-5.254-1.375l-.372-.215-3.878.98.998-3.882-.228-.382A9.944 9.944 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/>
    </svg>
  );
}
