"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Search, ChevronLeft, ChevronRight,
  ShoppingBag, CheckCircle2, Truck, Package,
  XCircle, Clock, MoreVertical, ExternalLink, AlertTriangle,
} from "lucide-react";
import Link from "next/link";

import { adminFetch } from "@/lib/admin-fetch";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

// ── Types ──────────────────────────────────────────────────────────────────

type OrderStatus =
  | "placed" | "pending" | "confirmed"
  | "purchased" | "shipped" | "delivered" | "cancelled";

interface Order {
  id:               string;
  order_number:     string;
  customer_name:    string;
  customer_phone:   string;
  customer_city:    string;
  status:           OrderStatus;
  total_lyd:        number;
  created_at:       string;
  status_updated_at:string;
  whatsapp_sent:    boolean;
  fraud_score:      number;
  fraud_flags:      string[];
}

interface Pagination {
  total: number;
  page:  number;
  limit: number;
  pages: number;
}

// ── Status helpers ─────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<OrderStatus, { label: string; color: string; bg: string }> = {
  placed:    { label: "Placed",     color: "text-blue-700",   bg: "bg-blue-50"   },
  pending:   { label: "Pending",    color: "text-yellow-700", bg: "bg-yellow-50" },
  confirmed: { label: "Confirmed",  color: "text-indigo-700", bg: "bg-indigo-50" },
  purchased: { label: "Purchased",  color: "text-purple-700", bg: "bg-purple-50" },
  shipped:   { label: "Shipped",    color: "text-orange-700", bg: "bg-orange-50" },
  delivered: { label: "Delivered",  color: "text-green-700",  bg: "bg-green-50"  },
  cancelled: { label: "Cancelled",  color: "text-red-700",    bg: "bg-red-50"    },
};

const NEXT_STATUSES: Partial<Record<OrderStatus, OrderStatus[]>> = {
  placed:    ["confirmed", "cancelled"],
  pending:   ["confirmed", "cancelled"],
  confirmed: ["purchased", "cancelled"],
  purchased: ["shipped",   "cancelled"],
  shipped:   ["delivered", "cancelled"],
};

// ── Fraud flag helpers ─────────────────────────────────────────────────────

const FRAUD_FLAG_LABELS: Record<string, string> = {
  multiple_orders_same_ip:  "Multiple orders, same device",
  high_active_orders:       "High active order count",
  duplicate_product_24h:    "Duplicate product in 24h",
};

function FraudBadge({ score, flags }: { score: number; flags: string[] }) {
  if (!score && !flags?.length) return null;
  const tip = flags?.length
    ? flags.map((f) => FRAUD_FLAG_LABELS[f] ?? f).join(" · ")
    : `Score: ${score}`;
  return (
    <span
      title={tip}
      className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[9px] tracking-widest uppercase font-medium bg-amber-50 text-amber-700 border border-amber-200 rounded cursor-help"
    >
      <AlertTriangle size={9} />
      Flagged
    </span>
  );
}

// ── Status badge ───────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: OrderStatus }) {
  const cfg = STATUS_CONFIG[status];
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] tracking-widest uppercase font-medium ${cfg.color} ${cfg.bg}`}>
      {cfg.label}
    </span>
  );
}

// ── Status updater dropdown ────────────────────────────────────────────────

function StatusMenu({
  order,
  onUpdate,
}: {
  order: Order;
  onUpdate: (id: string, status: OrderStatus, notes?: string) => Promise<void>;
}) {
  const [open, setOpen]     = useState(false);
  const [loading, setLoading] = useState(false);
  const nexts = NEXT_STATUSES[order.status] ?? [];

  const handle = async (status: OrderStatus) => {
    setOpen(false);
    setLoading(true);
    await onUpdate(order.id, status);
    setLoading(false);
  };

  if (nexts.length === 0) return null;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        disabled={loading}
        className="p-1.5 hover:bg-neutral-100 rounded transition-colors disabled:opacity-40"
      >
        <MoreVertical size={14} className="text-neutral-500" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-8 z-20 bg-white border border-neutral-200 rounded shadow-lg py-1 min-w-[140px]">
            {nexts.map((s) => (
              <button
                key={s}
                onClick={() => handle(s)}
                className="w-full text-left px-4 py-2 text-xs tracking-wide hover:bg-neutral-50 transition-colors"
              >
                Mark as <span className="font-medium capitalize">{s}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ── Page ───────────────────────────────────────────────────────────────────

export default function AdminOrdersPage() {
  const [orders, setOrders]         = useState<Order[]>([]);
  const [pagination, setPagination]     = useState<Pagination | null>(null);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState("");
  const [status, setStatus]         = useState<OrderStatus | "">("");
  const [page, setPage]             = useState(1);
  const [searchInput, setSearchInput]   = useState("");
  const [updateError, setUpdateError]   = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "20" });
      if (status) params.set("status", status);
      if (search) params.set("search", search);

      const res  = await adminFetch(`${API}/api/orders?${params}`);
      const json = await res.json();
      setOrders(json.data ?? []);
      setPagination(json.pagination ?? null);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [page, status, search]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  const handleStatusFilter = (s: OrderStatus | "") => {
    setStatus(s);
    setPage(1);
  };

  const handleUpdateStatus = async (
    id: string,
    newStatus: OrderStatus,
    notes?: string
  ) => {
    setUpdateError(null);
    try {
      const res = await adminFetch(`${API}/api/orders/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: newStatus, admin_notes: notes }),
      });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new Error(json.error ?? "Failed to update status");
      }
      await fetchOrders();
    } catch (err) {
      setUpdateError(err instanceof Error ? err.message : "Failed to update status");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {updateError && (
        <div className="bg-red-950 border border-red-800 text-red-300 text-xs tracking-wide px-4 py-3 flex items-center justify-between">
          <span>{updateError}</span>
          <button onClick={() => setUpdateError(null)} className="ml-4 text-red-400 hover:text-red-200">✕</button>
        </div>
      )}
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[10px] tracking-widest uppercase text-neutral-400">Admin</p>
          <h1 className="text-xl font-light tracking-widest uppercase">Orders</h1>
        </div>
        <Link href="/admin" className="text-xs tracking-widest uppercase text-neutral-400 hover:text-black transition-colors">
          ← Dashboard
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 items-center">
        {/* Search */}
        <form onSubmit={handleSearch} className="flex items-center gap-2 border border-neutral-200 px-3 py-2 flex-1 min-w-[220px] max-w-sm">
          <Search size={13} className="text-neutral-400 flex-shrink-0" />
          <input
            type="text"
            placeholder="Search order #, name, phone…"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="flex-1 text-xs tracking-wide focus:outline-none bg-transparent placeholder:text-neutral-300"
          />
        </form>

        {/* Status filter */}
        <div className="flex flex-wrap gap-1.5">
          {(["", "placed", "confirmed", "purchased", "shipped", "delivered", "cancelled"] as const).map((s) => (
            <button
              key={s}
              onClick={() => handleStatusFilter(s)}
              className={`px-3 py-1.5 text-[10px] tracking-widest uppercase rounded-full transition-colors ${
                status === s
                  ? "bg-black text-white"
                  : "bg-neutral-100 text-neutral-500 hover:bg-neutral-200"
              }`}
            >
              {s === "" ? "All" : s}
            </button>
          ))}
        </div>
      </div>

      {/* Stats bar */}
      {pagination && (
        <p className="text-[10px] tracking-widest uppercase text-neutral-400">
          {pagination.total} orders {search && `matching "${search}"`}
        </p>
      )}

      {/* Table */}
      <div className="border border-neutral-100 overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-neutral-100 bg-neutral-50">
              {["Order #", "Customer", "City", "Total", "Status", "Date", ""].map((h) => (
                <th key={h} className="text-left text-[9px] tracking-widest uppercase text-neutral-400 px-4 py-3 font-normal">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-50">
            {loading ? (
              Array.from({ length: 8 }).map((_, i) => (
                <tr key={i}>
                  {Array.from({ length: 7 }).map((_, j) => (
                    <td key={j} className="px-4 py-4">
                      <div className="h-3 bg-neutral-100 rounded animate-pulse w-20" />
                    </td>
                  ))}
                </tr>
              ))
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-16 text-center">
                  <p className="text-xs tracking-widest uppercase text-neutral-300">No orders found</p>
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr key={order.id} className="hover:bg-neutral-50 transition-colors">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-medium tracking-wide text-neutral-800">
                        {order.order_number}
                      </span>
                      {!order.whatsapp_sent && (
                        <span className="w-1.5 h-1.5 rounded-full bg-green-400 flex-shrink-0" title="New" />
                      )}
                      <FraudBadge score={order.fraud_score} flags={order.fraud_flags} />
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <p className="text-xs tracking-wide text-neutral-700">{order.customer_name}</p>
                    <p className="text-[10px] text-neutral-400 tracking-wide mt-0.5">{order.customer_phone}</p>
                  </td>
                  <td className="px-4 py-4">
                    <p className="text-xs tracking-wide text-neutral-600">{order.customer_city}</p>
                  </td>
                  <td className="px-4 py-4">
                    <p className="text-xs font-medium tracking-widest text-neutral-800">
                      {Number(order.total_lyd).toFixed(0)} LYD
                    </p>
                  </td>
                  <td className="px-4 py-4">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="px-4 py-4">
                    <p className="text-[10px] text-neutral-400 tracking-wide">
                      {new Date(order.created_at).toLocaleDateString("en-GB", {
                        day: "numeric", month: "short", year: "numeric",
                      })}
                    </p>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-1">
                      <Link
                        href={`/orders/${order.order_number}`}
                        target="_blank"
                        className="p-1.5 hover:bg-neutral-100 rounded transition-colors"
                        title="Track page"
                      >
                        <ExternalLink size={13} className="text-neutral-400" />
                      </Link>
                      <StatusMenu order={order} onUpdate={handleUpdateStatus} />
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination && pagination.pages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-[10px] tracking-widest uppercase text-neutral-400">
            Page {pagination.page} of {pagination.pages}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="p-2 border border-neutral-200 hover:border-black transition-colors disabled:opacity-30"
            >
              <ChevronLeft size={13} />
            </button>
            <button
              onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
              disabled={page >= pagination.pages}
              className="p-2 border border-neutral-200 hover:border-black transition-colors disabled:opacity-30"
            >
              <ChevronRight size={13} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
