"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Package, ShoppingCart, TrendingUp, AlertTriangle,
  Plus, ArrowRight, RefreshCw,
} from "lucide-react";
import { adminFetch } from "@/lib/admin-fetch";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

// ── Types ──────────────────────────────────────────────────────────────────

type OrderStatus = "placed" | "pending" | "confirmed" | "purchased" | "shipped" | "delivered" | "cancelled";

interface RecentOrder {
  order_number: string;
  customer_name: string;
  customer_city: string;
  total_lyd: number;
  status: OrderStatus;
  created_at: string;
}

interface Stats {
  totalProducts: number;
  ordersToday:   number;
  revenue:       number;
  lowStock:      number;
}

const STATUS_STYLES: Record<string, string> = {
  placed:    "bg-blue-900/30 text-blue-400",
  pending:   "bg-yellow-900/30 text-yellow-400",
  confirmed: "bg-indigo-900/30 text-indigo-400",
  purchased: "bg-purple-900/30 text-purple-400",
  shipped:   "bg-orange-900/30 text-orange-400",
  delivered: "bg-green-900/30 text-green-400",
  cancelled: "bg-red-900/30 text-red-400",
};

// ── Import widget ──────────────────────────────────────────────────────────

function QuickImport() {
  const [url, setUrl]       = useState("");
  const [state, setState]   = useState<"idle" | "loading" | "done" | "error">("idle");
  const [msg, setMsg]       = useState("");

  const handleImport = async () => {
    if (!url.trim()) return;
    setState("loading");
    setMsg("");
    try {
      const res  = await adminFetch(`${API}/api/import`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Import failed");
      setMsg(json.message ?? "Import started");
      setState("done");
      setUrl("");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Import failed");
      setState("error");
    }
  };

  return (
    <div className="bg-neutral-900 border border-neutral-800 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xs tracking-widest uppercase">Quick Import</h2>
        <Link href="/admin/import" className="text-[10px] tracking-widest uppercase text-neutral-500 hover:text-white transition-colors">
          Full importer →
        </Link>
      </div>
      <div className="flex gap-3 max-w-2xl">
        <input
          type="url"
          placeholder="https://www.sephora.com.tr/..."
          value={url}
          onChange={(e) => { setUrl(e.target.value); setState("idle"); }}
          onKeyDown={(e) => e.key === "Enter" && handleImport()}
          className="flex-1 bg-neutral-800 border border-neutral-700 px-4 py-2.5 text-xs tracking-wide text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:border-neutral-400 transition-colors"
        />
        <button
          onClick={handleImport}
          disabled={state === "loading" || !url.trim()}
          className="bg-white text-black px-6 py-2.5 text-xs tracking-widest uppercase hover:bg-neutral-100 transition-colors disabled:opacity-40 whitespace-nowrap flex items-center gap-2"
        >
          {state === "loading" ? <RefreshCw size={12} className="animate-spin" /> : <Plus size={12} />}
          Import
        </button>
      </div>
      {msg && (
        <p className={`text-[10px] tracking-wide mt-2 ${state === "error" ? "text-red-400" : "text-green-400"}`}>
          {msg}
        </p>
      )}
    </div>
  );
}

// ── Page ───────────────────────────────────────────────────────────────────

export default function AdminDashboard() {
  const [stats, setStats]   = useState<Stats | null>(null);
  const [orders, setOrders] = useState<RecentOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [prodRes, orderRes, lowRes] = await Promise.all([
          adminFetch(`${API}/api/products?limit=1&is_active=true`),
          adminFetch(`${API}/api/orders?limit=5`),
          adminFetch(`${API}/api/products?limit=1&stock_status=low_stock`),
        ]);

        const [prodJson, orderJson, lowJson] = await Promise.all([
          prodRes.json(), orderRes.json(), lowRes.json(),
        ]);

        const allOrders: RecentOrder[] = orderJson.data ?? [];
        const todayStr = new Date().toISOString().slice(0, 10);
        const ordersToday = allOrders.filter((o) => o.created_at.startsWith(todayStr)).length;
        const revenue = allOrders.reduce((s, o) => s + Number(o.total_lyd), 0);

        setStats({
          totalProducts: prodJson.pagination?.total ?? 0,
          ordersToday,
          revenue,
          lowStock: lowJson.pagination?.total ?? 0,
        });
        setOrders(allOrders.slice(0, 5));
      } catch {
        setStats({ totalProducts: 0, ordersToday: 0, revenue: 0, lowStock: 0 });
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const STAT_CARDS = [
    { label: "Total Products", value: stats?.totalProducts ?? "—", icon: Package,       sub: "Active listings",   href: "/admin/products" },
    { label: "Orders Today",   value: stats?.ordersToday   ?? "—", icon: ShoppingCart,  sub: "Cash on delivery",  href: "/admin/orders" },
    { label: "Revenue (LYD)",  value: stats ? stats.revenue.toFixed(0) : "—", icon: TrendingUp, sub: "Recent orders total", href: "/admin/orders" },
    { label: "Low Stock",      value: stats?.lowStock      ?? "—", icon: AlertTriangle, sub: "Need attention",    href: "/admin/products?stock_status=low_stock" },
  ];

  return (
    <div className="space-y-8 max-w-7xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-light tracking-widest uppercase">Dashboard</h1>
        <Link
          href="/admin/import"
          className="flex items-center gap-2 bg-white text-black px-4 py-2 text-xs tracking-widest uppercase hover:bg-neutral-100 transition-colors"
        >
          <Plus size={13} /> Import Product
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {STAT_CARDS.map((s) => (
          <Link key={s.label} href={s.href} className="bg-neutral-900 border border-neutral-800 p-5 space-y-3 hover:border-neutral-600 transition-colors block">
            <div className="flex items-center justify-between">
              <p className="text-[10px] tracking-widest uppercase text-neutral-500">{s.label}</p>
              <s.icon size={14} className="text-neutral-600" />
            </div>
            {loading ? (
              <div className="h-7 bg-neutral-800 rounded animate-pulse w-16" />
            ) : (
              <p className="text-2xl font-light tracking-widest">{s.value}</p>
            )}
            <p className="text-[10px] text-neutral-500 tracking-wide">{s.sub}</p>
          </Link>
        ))}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Manage Products", href: "/admin/products", icon: Package },
          { label: "View Orders",     href: "/admin/orders",   icon: ShoppingCart },
          { label: "Import URL",      href: "/admin/import",   icon: Plus },
          { label: "Low Stock",       href: "/admin/products?stock_status=low_stock", icon: AlertTriangle },
        ].map((a) => (
          <Link key={a.label} href={a.href}
            className="flex items-center gap-2.5 bg-neutral-900 border border-neutral-800 px-4 py-3 text-xs tracking-widest uppercase text-neutral-400 hover:text-white hover:border-neutral-600 transition-colors"
          >
            <a.icon size={13} className="flex-shrink-0" />
            {a.label}
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent orders */}
        <div className="lg:col-span-2 bg-neutral-900 border border-neutral-800">
          <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-800">
            <h2 className="text-xs tracking-widest uppercase">Recent Orders</h2>
            <Link href="/admin/orders" className="flex items-center gap-1 text-[10px] tracking-widest uppercase text-neutral-500 hover:text-white transition-colors">
              View All <ArrowRight size={10} />
            </Link>
          </div>
          <div className="divide-y divide-neutral-800">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="px-5 py-4 flex items-center justify-between">
                  <div className="space-y-1.5">
                    <div className="h-3 bg-neutral-800 rounded animate-pulse w-32" />
                    <div className="h-2.5 bg-neutral-800 rounded animate-pulse w-20" />
                  </div>
                  <div className="h-3 bg-neutral-800 rounded animate-pulse w-16" />
                </div>
              ))
            ) : orders.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <p className="text-[10px] tracking-widest uppercase text-neutral-600">No orders yet</p>
              </div>
            ) : orders.map((o) => (
              <div key={o.order_number} className="flex items-center justify-between px-5 py-3.5 hover:bg-neutral-800/50 transition-colors">
                <div className="flex items-center gap-4">
                  <span className="text-[10px] tracking-widest text-neutral-500 font-mono">{o.order_number}</span>
                  <div>
                    <p className="text-xs tracking-wide text-white">{o.customer_name}</p>
                    <p className="text-[10px] text-neutral-500 tracking-wide">{o.customer_city}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs tracking-widest text-neutral-300">{Number(o.total_lyd).toFixed(0)} LYD</span>
                  <span className={`text-[10px] tracking-widest uppercase px-2 py-0.5 rounded-sm ${STATUS_STYLES[o.status] ?? ""}`}>
                    {o.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick links */}
        <div className="bg-neutral-900 border border-neutral-800">
          <div className="px-5 py-4 border-b border-neutral-800">
            <h2 className="text-xs tracking-widest uppercase">Quick Links</h2>
          </div>
          <div className="p-4 space-y-2">
            {[
              { label: "All Products",          href: "/admin/products" },
              { label: "Out of Stock",           href: "/admin/products?stock_status=out_of_stock" },
              { label: "Placed Orders",          href: "/admin/orders?status=placed" },
              { label: "Confirmed Orders",       href: "/admin/orders?status=confirmed" },
              { label: "Shipped Orders",         href: "/admin/orders?status=shipped" },
              { label: "Import from Sephora",    href: "/admin/import" },
            ].map((l) => (
              <Link key={l.href} href={l.href}
                className="flex items-center justify-between px-3 py-2.5 text-xs tracking-wide text-neutral-400 hover:text-white hover:bg-neutral-800 rounded transition-colors"
              >
                {l.label}
                <ArrowRight size={11} className="text-neutral-600" />
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Quick import */}
      <QuickImport />
    </div>
  );
}
