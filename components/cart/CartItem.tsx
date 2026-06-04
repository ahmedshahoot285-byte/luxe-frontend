"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, X, Trash2 } from "lucide-react";
import { useCart, CartItem as CartItemType } from "@/context/CartContext";
import { clsx } from "clsx";

interface CartItemProps {
  item: CartItemType;
  compact?: boolean;           // slimmer layout for mini-cart drawer
}

export default function CartItem({ item, compact = false }: CartItemProps) {
  const { removeItem, updateItem } = useCart();

  const dec = () => updateItem(item.id, item.quantity - 1);
  const inc = () => updateItem(item.id, item.quantity + 1);

  if (compact) {
    return (
      <div className="flex gap-3 py-4 border-b border-neutral-100 last:border-0">
        {/* Image */}
        <Link href={`/products/${item.slug}`} className="relative w-14 h-18 flex-shrink-0 bg-neutral-50 overflow-hidden" style={{height: 72}}>
          <Image src={item.image || "https://placehold.co/56x72/f5f5f5/1a1a1a?text=."} alt={item.name}
            fill className="object-cover" sizes="56px" />
        </Link>
        {/* Info */}
        <div className="flex-1 min-w-0">
          <p className="text-[9px] tracking-widest uppercase text-neutral-400 truncate">{item.brand}</p>
          <Link href={`/products/${item.slug}`}
            className="text-[11px] font-medium leading-snug text-neutral-900 line-clamp-2 hover:underline underline-offset-2">
            {item.name}
          </Link>
          {item.variant && <p className="text-[9px] text-neutral-400 mt-0.5">{item.variant}</p>}
          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center border border-neutral-200">
              <button onClick={dec} className="w-6 h-6 flex items-center justify-center hover:bg-neutral-50 disabled:opacity-30" disabled={item.quantity <= 1}>
                <Minus size={9} />
              </button>
              <span className="w-6 text-center text-[11px] tabular-nums">{item.quantity}</span>
              <button onClick={inc} className="w-6 h-6 flex items-center justify-center hover:bg-neutral-50">
                <Plus size={9} />
              </button>
            </div>
            <div className="flex items-center gap-2">
              <p className="text-[11px] tracking-widest text-neutral-800">
                {(item.price_lyd * item.quantity).toFixed(0)} LYD
              </p>
              <button onClick={() => removeItem(item.id)} className="text-neutral-300 hover:text-black transition-colors">
                <X size={12} />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-5 py-6 border-b border-neutral-100">
      {/* Image */}
      <Link href={`/products/${item.slug}`}
        className="relative w-24 h-32 flex-shrink-0 bg-neutral-50 overflow-hidden group">
        <Image src={item.image || "https://placehold.co/96x128/f5f5f5/1a1a1a?text=."} alt={item.name}
          fill className="object-cover group-hover:scale-105 transition-transform duration-500" sizes="96px" />
      </Link>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] tracking-widest uppercase text-neutral-400">{item.brand}</p>
            <Link href={`/products/${item.slug}`}
              className="block text-sm font-medium tracking-wide text-neutral-900 leading-snug mt-0.5 hover:underline underline-offset-2">
              {item.name}
            </Link>
            {item.variant && (
              <p className="text-xs text-neutral-500 tracking-wide mt-1">{item.variant}</p>
            )}
          </div>
          {/* Remove — full size */}
          <button onClick={() => removeItem(item.id)}
            className="text-neutral-300 hover:text-black transition-colors flex-shrink-0 p-1 -mr-1"
            aria-label="Remove item">
            <Trash2 size={15} />
          </button>
        </div>

        {/* Qty + Line total */}
        <div className="flex items-center justify-between mt-5">
          {/* Stepper */}
          <div className="flex items-center border border-neutral-200">
            <button onClick={dec} disabled={item.quantity <= 1}
              className="w-9 h-9 flex items-center justify-center hover:bg-neutral-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              aria-label="Decrease quantity">
              <Minus size={12} />
            </button>
            <span className="w-10 text-center text-sm tabular-nums select-none">
              {item.quantity}
            </span>
            <button onClick={inc}
              className="w-9 h-9 flex items-center justify-center hover:bg-neutral-50 transition-colors"
              aria-label="Increase quantity">
              <Plus size={12} />
            </button>
          </div>

          <div className="text-right">
            <p className="text-sm font-light tracking-widest text-neutral-900">
              {(item.price_lyd * item.quantity).toFixed(0)} LYD
            </p>
            {item.quantity > 1 && (
              <p className="text-[10px] text-neutral-400 tracking-wide">
                {item.price_lyd.toFixed(0)} LYD each
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
