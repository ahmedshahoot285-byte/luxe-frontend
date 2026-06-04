import type { Metadata } from "next";

export const metadata: Metadata = {
  title:       "Shipping & Delivery",
  description: "Free delivery on orders over 300 LYD. We deliver to all Libyan cities in 3–7 business days. Cash on delivery — no prepayment required.",
  alternates:  { canonical: "/shipping" },
};

export default function ShippingPage() {
  return (
    <div className="max-w-2xl mx-auto px-5 sm:px-8 py-24">
      <p className="label-xs mb-4">Logistics</p>
      <h1 className="font-display text-4xl md:text-5xl font-light tracking-widest uppercase mb-12">
        Shipping & Delivery
      </h1>

      <div className="space-y-10 text-sm text-neutral-600 tracking-wide leading-relaxed">

        <section className="space-y-3">
          <h2 className="text-[11px] tracking-widest uppercase font-medium text-neutral-900">Delivery Areas</h2>
          <p>We deliver to <strong className="text-neutral-800">all cities across Libya</strong> including Tripoli, Benghazi, Misrata, Sabha, Derna, Tobruk, and more.</p>
        </section>

        <div className="divider" />

        <section className="space-y-3">
          <h2 className="text-[11px] tracking-widest uppercase font-medium text-neutral-900">Delivery Times</h2>
          <p>Standard delivery takes <strong className="text-neutral-800">3–7 business days</strong> from order confirmation. Remote areas may take slightly longer.</p>
          <p>Orders are dispatched within 24 hours of confirmation by our team.</p>
        </section>

        <div className="divider" />

        <section className="space-y-3">
          <h2 className="text-[11px] tracking-widest uppercase font-medium text-neutral-900">Delivery Fees</h2>
          <div className="bg-neutral-50 p-5 space-y-3">
            <div className="flex justify-between text-xs">
              <span className="text-neutral-500 tracking-wide">Orders under 300 LYD</span>
              <span className="font-medium text-neutral-800">25 LYD</span>
            </div>
            <div className="border-t border-neutral-100" />
            <div className="flex justify-between text-xs">
              <span className="text-neutral-500 tracking-wide">Orders 300 LYD and above</span>
              <span className="font-medium text-green-700">Free</span>
            </div>
          </div>
        </section>

        <div className="divider" />

        <section className="space-y-3">
          <h2 className="text-[11px] tracking-widest uppercase font-medium text-neutral-900">Payment</h2>
          <p>All orders are <strong className="text-neutral-800">Cash on Delivery</strong>. You pay when the order arrives — no card, no prepayment.</p>
        </section>

        <div className="divider" />

        <section className="space-y-3">
          <h2 className="text-[11px] tracking-widest uppercase font-medium text-neutral-900">Order Tracking</h2>
          <p>After placing your order, you receive an order number. You can track your order at any time using the link sent via WhatsApp, or by visiting the <strong className="text-neutral-800">Track Order</strong> page.</p>
        </section>

      </div>
    </div>
  );
}
