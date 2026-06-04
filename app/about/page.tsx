import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title:       "About Us",
  description: "LUXE brings authentic Sephora Turkey beauty products to Libya. 100% genuine cosmetics, cash on delivery, delivered to every city.",
  alternates:  { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="max-w-2xl mx-auto px-5 sm:px-8 py-24">
      <p className="label-xs mb-4">Our Story</p>
      <h1 className="font-display text-4xl md:text-5xl font-light tracking-widest uppercase mb-12">
        About LUXE
      </h1>

      <div className="space-y-8 text-sm text-neutral-600 tracking-wide leading-relaxed">
        <p>
          LUXE is a premium beauty reseller bringing the best of <strong className="text-neutral-900 font-medium">Sephora Turkey</strong> directly
          to customers across Libya. Every product is purchased directly from Sephora Turkey stores,
          guaranteeing 100% authenticity.
        </p>

        <div className="border-l-2 border-gold pl-6 py-1">
          <p className="text-neutral-700 italic font-light text-base">
            "Premium beauty, delivered to your door — no matter where in Libya you are."
          </p>
        </div>

        <p>
          We handle the logistics so you don't have to. Browse our curated collection of skincare,
          makeup, fragrance, and haircare from world-renowned brands, place your order via WhatsApp,
          and pay cash when it arrives.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-4">
          {[
            { title: "100% Authentic", desc: "Every item sourced directly from Sephora Turkey" },
            { title: "Cash on Delivery", desc: "No prepayment required — ever" },
            { title: "Libya-Wide", desc: "Delivering to all cities across Libya" },
          ].map((item) => (
            <div key={item.title} className="text-center p-6 border border-neutral-100">
              <div className="w-5 h-px bg-gold mx-auto mb-4" />
              <p className="text-[11px] tracking-widest uppercase font-medium text-neutral-800 mb-2">{item.title}</p>
              <p className="text-[11px] text-neutral-400 tracking-wide leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        <p>
          Have a question or want to place a custom order? We&apos;re always reachable on WhatsApp.
        </p>
      </div>

      <div className="mt-12 flex flex-wrap gap-4">
        <Link href="/products" className="btn-primary inline-block">Shop Now</Link>
        <Link href="/contact" className="btn-outline inline-block">Contact Us</Link>
      </div>
    </div>
  );
}
