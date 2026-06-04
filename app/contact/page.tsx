import type { Metadata } from "next";

export const metadata: Metadata = {
  title:       "Contact Us",
  description: "Get in touch with LUXE via WhatsApp. We respond within 2 hours, Sat–Thu 9am–10pm. Order enquiries, product questions, and returns.",
  alternates:  { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="max-w-2xl mx-auto px-5 sm:px-8 py-24">
      <p className="label-xs mb-4">Get in Touch</p>
      <h1 className="font-display text-4xl md:text-5xl font-light tracking-widest uppercase mb-12">
        Contact Us
      </h1>

      <div className="space-y-10 text-sm text-neutral-600 tracking-wide leading-relaxed">

        <p>
          We operate exclusively via <strong className="text-neutral-800">WhatsApp</strong>. Whether you have a product question,
          want to check availability, or need help with an order — just send us a message.
        </p>

        <div className="border border-neutral-100 p-8 text-center space-y-5">
          <div className="w-5 h-px bg-gold mx-auto" />
          <p className="text-[10px] tracking-widest uppercase text-neutral-400">Order & enquiries</p>
          <a
            href="https://wa.me/218XXXXXXXXX"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 bg-[#25D366] text-white px-8 py-4
                       text-[11px] tracking-widest uppercase
                       hover:bg-[#20bd5a] active:scale-[0.98]
                       transition-all duration-300"
          >
            <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
              <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.126 1.532 5.859L.057 23.704a.75.75 0 00.918.918l5.84-1.476A11.945 11.945 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.907 0-3.699-.5-5.254-1.375l-.372-.215-3.878.98.998-3.882-.228-.382A9.944 9.944 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/>
            </svg>
            Chat on WhatsApp
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {[
            { label: "Hours", value: "Sat – Thu · 9am – 10pm" },
            { label: "Language", value: "Arabic & English" },
            { label: "Response Time", value: "Usually within 2 hours" },
            { label: "Orders", value: "Via WhatsApp only" },
          ].map((item) => (
            <div key={item.label} className="flex gap-4 text-xs">
              <span className="text-[10px] tracking-widest uppercase text-neutral-300 w-28 flex-shrink-0 pt-0.5">{item.label}</span>
              <span className="text-neutral-600">{item.value}</span>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
