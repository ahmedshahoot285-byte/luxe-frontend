import type { Metadata } from "next";

export const metadata: Metadata = {
  title:       "Return Policy",
  description: "Free returns on damaged or incorrect items within 48 hours of delivery. Contact us via WhatsApp to initiate a return.",
  alternates:  { canonical: "/returns" },
};

export default function ReturnsPage() {
  return (
    <div className="max-w-2xl mx-auto px-5 sm:px-8 py-24">
      <p className="label-xs mb-4">Policy</p>
      <h1 className="font-display text-4xl md:text-5xl font-light tracking-widest uppercase mb-12">
        Return Policy
      </h1>

      <div className="space-y-10 text-sm text-neutral-600 tracking-wide leading-relaxed">

        <section className="space-y-3">
          <h2 className="text-[11px] tracking-widest uppercase font-medium text-neutral-900">Eligibility</h2>
          <p>Returns are accepted for items that arrive <strong className="text-neutral-800">damaged, defective, or incorrect</strong>. All returns must be initiated within <strong className="text-neutral-800">48 hours</strong> of receiving your order.</p>
        </section>

        <div className="divider" />

        <section className="space-y-3">
          <h2 className="text-[11px] tracking-widest uppercase font-medium text-neutral-900">How to Return</h2>
          <ol className="list-none space-y-4">
            {[
              "Contact us via WhatsApp within 48 hours of delivery",
              "Send clear photos of the damaged or incorrect item",
              "Our team will confirm the return and arrange collection",
              "A replacement or refund will be processed within 3–5 days",
            ].map((step, i) => (
              <li key={i} className="flex gap-4">
                <span className="text-[10px] tracking-widest uppercase text-neutral-300 w-5 flex-shrink-0 pt-0.5">0{i + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </section>

        <div className="divider" />

        <section className="space-y-3">
          <h2 className="text-[11px] tracking-widest uppercase font-medium text-neutral-900">Return Shipping</h2>
          <p>Return shipping is <strong className="text-neutral-800">free of charge</strong> for all eligible returns. We will arrange collection from your address.</p>
        </section>

        <div className="divider" />

        <section className="space-y-3">
          <h2 className="text-[11px] tracking-widest uppercase font-medium text-neutral-900">Non-Returnable Items</h2>
          <p>For hygiene reasons, the following cannot be returned unless damaged or defective:</p>
          <ul className="list-none space-y-1.5 pl-4">
            {["Opened skincare products", "Lipsticks and lip glosses", "Mascaras and eye pencils", "Perfumes with broken seals"].map((item) => (
              <li key={item} className="flex items-center gap-2 text-neutral-500">
                <span className="w-1 h-1 bg-neutral-300 rounded-full flex-shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </section>

        <div className="bg-neutral-50 p-5 text-xs tracking-wide text-neutral-500">
          <p>Questions about a return? <strong className="text-neutral-700">Contact us on WhatsApp</strong> — we respond within a few hours.</p>
        </div>

      </div>
    </div>
  );
}
