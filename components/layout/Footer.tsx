import Link from "next/link";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

async function getWhatsAppNumber(): Promise<string> {
  try {
    const res = await fetch(`${API}/api/settings`, { next: { revalidate: 3600 } });
    if (!res.ok) return "218XXXXXXXXX";
    const json = await res.json();
    return json.data?.whatsapp_admin_number ?? "218XXXXXXXXX";
  } catch {
    return "218XXXXXXXXX";
  }
}

const SHOP_LINKS = [
  { label: "Skincare",  href: "/category/skincare"  },
  { label: "Makeup",    href: "/category/makeup"    },
  { label: "Fragrance", href: "/category/fragrance" },
  { label: "Haircare",  href: "/category/haircare"  },
  { label: "All Products", href: "/products"        },
];
const INFO_LINKS = [
  { label: "About Us",           href: "/about"    },
  { label: "Shipping & Delivery",href: "/shipping" },
  { label: "Return Policy",      href: "/returns"  },
  { label: "Contact",            href: "/contact"  },
];

export default async function Footer() {
  const waNumber = await getWhatsAppNumber();
  return (
    <footer className="bg-charcoal text-white">
      {/* Top bar */}
      <div className="border-b border-white/5">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div>
            <h3 className="font-display text-3xl font-light tracking-mega uppercase mb-3">LUXE</h3>
            <p className="text-[11px] text-neutral-500 tracking-widest leading-relaxed max-w-xs">
              Premium beauty from Sephora Turkey, delivered across Libya.
            </p>
          </div>

          {/* Newsletter-style CTA */}
          <div className="flex flex-col gap-2">
            <p className="text-[10px] tracking-ultra uppercase text-neutral-500">Order via WhatsApp</p>
            <a
              href={`https://wa.me/${waNumber}`}
              className="inline-flex items-center gap-2.5 bg-white text-black px-6 py-3
                         text-[11px] tracking-widest uppercase
                         hover:bg-neutral-100 active:scale-[0.98]
                         transition-all duration-300"
            >
              <WhatsAppIcon />
              Chat with Us
            </a>
          </div>
        </div>
      </div>

      {/* Links grid */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
          {/* Shop */}
          <div>
            <h4 className="text-[10px] tracking-ultra uppercase text-neutral-500 mb-5">Shop</h4>
            <ul className="space-y-3.5">
              {SHOP_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-[12px] text-neutral-400 hover:text-white tracking-wide
                               transition-colors duration-200 link-luxury"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Info */}
          <div>
            <h4 className="text-[10px] tracking-ultra uppercase text-neutral-500 mb-5">Information</h4>
            <ul className="space-y-3.5">
              {INFO_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-[12px] text-neutral-400 hover:text-white tracking-wide
                               transition-colors duration-200 link-luxury"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Delivery */}
          <div>
            <h4 className="text-[10px] tracking-ultra uppercase text-neutral-500 mb-5">Delivery</h4>
            <ul className="space-y-3.5">
              {[
                "Cash on Delivery",
                "3–7 Business Days",
                "All Cities in Libya",
                "Free above 300 LYD",
              ].map((item) => (
                <li key={item} className="text-[12px] text-neutral-500 tracking-wide">{item}</li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-[10px] tracking-ultra uppercase text-neutral-500 mb-5">Contact</h4>
            <ul className="space-y-3.5">
              <li className="text-[12px] text-neutral-500 tracking-wide">WhatsApp Orders Only</li>
              <li className="text-[12px] text-neutral-500 tracking-wide">Orders Ship within 24h</li>
              <li className="text-[12px] text-neutral-500 tracking-wide">Returns via WhatsApp</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/5">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-6
                         flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[10px] text-neutral-600 tracking-widest">
            © 2025 LUXE. All rights reserved.
          </p>
          <p className="text-[10px] text-neutral-600 tracking-widest">
            Prices in LYD · Cash on Delivery
          </p>
        </div>
      </div>
    </footer>
  );
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
      <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.126 1.532 5.859L.057 23.704a.75.75 0 00.918.918l5.84-1.476A11.945 11.945 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.907 0-3.699-.5-5.254-1.375l-.372-.215-3.878.98.998-3.882-.228-.382A9.944 9.944 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/>
    </svg>
  );
}
