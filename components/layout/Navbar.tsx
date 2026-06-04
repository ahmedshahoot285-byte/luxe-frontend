"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { ShoppingBag, Search, X, Menu } from "lucide-react";
import { useCart } from "@/context/CartContext";
import MiniCart from "@/components/cart/MiniCart";
import { useRouter, usePathname } from "next/navigation";

const CATEGORIES = [
  { label: "Skincare",  slug: "skincare"  },
  { label: "Makeup",    slug: "makeup"    },
  { label: "Fragrance", slug: "fragrance" },
  { label: "Haircare",  slug: "haircare"  },
  { label: "Gifts",     slug: "gifts"     },
];

export default function Navbar() {
  const [mobileOpen,  setMobileOpen]  = useState(false);
  const [searchOpen,  setSearchOpen]  = useState(false);
  const [cartOpen,    setCartOpen]    = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolled,    setScrolled]    = useState(false);
  const { count } = useCart();
  const router   = useRouter();
  const pathname = usePathname();

  // Shadow on scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close mobile on route change
  useEffect(() => { setMobileOpen(false); setSearchOpen(false); }, [pathname]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setSearchOpen(false);
      setSearchQuery("");
      router.push(`/products?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <>
      {/* ── Announcement bar ──────────────────────────────────────── */}
      <div className="bg-charcoal text-white text-center py-2 sm:py-2.5">
        <p className="text-[9px] sm:text-[10px] tracking-[0.3em] sm:tracking-mega uppercase font-light">
          Free delivery on orders over 300 LYD
        </p>
      </div>

      {/* ── Main header ───────────────────────────────────────────── */}
      <header
        className={`sticky top-0 z-30 bg-white transition-shadow duration-300 ${
          scrolled ? "shadow-[0_1px_16px_rgba(0,0,0,0.06)]" : "border-b border-neutral-100"
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex items-center justify-between h-[64px]">

            {/* Mobile hamburger */}
            <button
              className="md:hidden p-1 -ml-1 text-neutral-700 hover:text-black transition-colors"
              onClick={() => { setMobileOpen(!mobileOpen); setSearchOpen(false); }}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
            </button>

            {/* Logo */}
            <Link
              href="/"
              className="absolute left-1/2 -translate-x-1/2 md:static md:translate-x-0
                         font-display text-[22px] font-light tracking-mega uppercase
                         hover:opacity-70 transition-opacity duration-300"
            >
              LUXE
            </Link>

            {/* Desktop nav */}
            <nav className="hidden md:flex items-center gap-9">
              {CATEGORIES.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/category/${cat.slug}`}
                  className={`text-[11px] tracking-widest uppercase transition-colors duration-200 link-luxury
                    ${pathname === `/category/${cat.slug}` ? "text-black" : "text-neutral-500 hover:text-black"}`}
                >
                  {cat.label}
                </Link>
              ))}
            </nav>

            {/* Icons */}
            <div className="flex items-center gap-1 sm:gap-5">
              <button
                onClick={() => { setSearchOpen((o) => !o); setMobileOpen(false); }}
                aria-label="Search"
                className="p-2.5 -mr-1 text-neutral-600 hover:text-black transition-colors duration-200"
              >
                {searchOpen
                  ? <X size={18} strokeWidth={1.5} />
                  : <Search size={18} strokeWidth={1.5} />
                }
              </button>

              <button
                onClick={() => setCartOpen(true)}
                className="relative p-2.5 -mr-2.5 text-neutral-600 hover:text-black transition-colors duration-200"
                aria-label="Open cart"
              >
                <ShoppingBag size={18} strokeWidth={1.5} />
                {count > 0 && (
                  <span className="absolute top-1 right-1 bg-black text-white text-[9px] min-w-[16px] h-4 flex items-center justify-center rounded-full px-0.5 leading-none font-medium">
                    {count > 9 ? "9+" : count}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* ── Search bar ──────────────────────────────────────── */}
          <div
            className={`overflow-hidden transition-all duration-400 ease-reveal ${
              searchOpen ? "max-h-16 opacity-100 pb-4" : "max-h-0 opacity-0"
            }`}
          >
            <form onSubmit={handleSearch}>
              <div className="relative">
                <Search size={14} className="absolute left-0 top-1/2 -translate-y-1/2 text-neutral-300 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products, brands…"
                  autoFocus={searchOpen}
                  className="w-full pl-6 pr-8 py-2 border-b border-neutral-200 text-sm tracking-wide
                             focus:outline-none focus:border-black transition-colors duration-300
                             placeholder:text-neutral-300 bg-transparent"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-0 top-1/2 -translate-y-1/2 text-neutral-300 hover:text-black transition-colors"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* ── Mobile menu ────────────────────────────────────────── */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-400 ease-reveal bg-white ${
            mobileOpen ? "max-h-[400px] border-t border-neutral-100" : "max-h-0"
          }`}
        >
          <nav className="px-5 py-6 space-y-px">
            {CATEGORIES.map((cat, i) => (
              <Link
                key={cat.slug}
                href={`/category/${cat.slug}`}
                style={{ animationDelay: `${i * 50}ms` }}
                className="flex items-center justify-between py-3.5 border-b border-neutral-50
                           text-[11px] tracking-widest uppercase text-neutral-700 hover:text-black
                           transition-colors duration-200"
              >
                {cat.label}
                <span className="text-neutral-300">→</span>
              </Link>
            ))}
            <Link
              href="/products"
              className="flex items-center justify-between py-3.5
                         text-[11px] tracking-widest uppercase text-neutral-700 hover:text-black
                         transition-colors duration-200"
            >
              All Products
              <span className="text-neutral-300">→</span>
            </Link>
          </nav>
        </div>
      </header>

      {/* Mini cart drawer */}
      <MiniCart open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}
