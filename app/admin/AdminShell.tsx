"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Package, ShoppingCart,
  Link as LinkIcon, Settings, LogOut, RefreshCw, HardDrive,
} from "lucide-react";

const NAV = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/admin" },
  { icon: Package,         label: "Products",  href: "/admin/products" },
  { icon: LinkIcon,        label: "Import",    href: "/admin/import" },
  { icon: ShoppingCart,    label: "Orders",    href: "/admin/orders"   },
  { icon: RefreshCw,       label: "Sync",      href: "/admin/sync"     },
  { icon: HardDrive,       label: "Backups",   href: "/admin/backups"  },
  { icon: Settings,        label: "Settings",  href: "/admin/settings" },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();

  const active = (href: string) =>
    href === "/admin" ? path === "/admin" : path.startsWith(href);

  return (
    <div className="min-h-screen flex bg-neutral-950 text-white">
      {/* Sidebar */}
      <aside className="w-56 flex-shrink-0 border-r border-neutral-800 flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-neutral-800">
          <span className="text-sm tracking-[0.3em] font-light uppercase">LUXE Admin</span>
        </div>

        <nav className="flex-1 py-6 space-y-0.5 px-3">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded text-xs tracking-widest uppercase transition-colors ${
                active(item.href)
                  ? "bg-white text-black"
                  : "text-neutral-400 hover:text-white hover:bg-neutral-800"
              }`}
            >
              <item.icon size={14} />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="p-3 border-t border-neutral-800">
          <button className="flex items-center gap-3 px-3 py-2.5 w-full rounded text-xs tracking-widest uppercase text-neutral-500 hover:text-white hover:bg-neutral-800 transition-colors">
            <LogOut size={14} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-neutral-800 flex items-center justify-between px-6 flex-shrink-0">
          <p className="text-xs text-neutral-500 tracking-wide">
            {new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 bg-neutral-700 rounded-full flex items-center justify-center text-[10px] uppercase font-medium">A</div>
            <span className="text-xs text-neutral-400 tracking-wide">Admin</span>
          </div>
        </header>
        <main className="flex-1 p-6 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
