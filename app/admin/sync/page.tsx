"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import {
  RefreshCw, Play, Square, CheckCircle, XCircle, AlertCircle,
  Loader2, Clock, Minus, TrendingUp, TrendingDown, Trash2,
  ChevronDown, ChevronUp, ExternalLink,
} from "lucide-react";

import { adminFetch } from "@/lib/admin-fetch";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

// ── Types ──────────────────────────────────────────────────────────────────

type SyncStatus = "running" | "completed" | "failed" | "cancelled";

interface SyncJob {
  id:            string;
  trigger:       "manual" | "scheduled";
  status:        SyncStatus;
  total:         number;
  updated:       number;
  unchanged:     number;
  deleted:       number;
  failed:        number;
  started_at:    string;
  completed_at?: string;
  error_message?: string;
}

interface SyncLog {
  id:            string;
  product_id:    string;
  product_name:  string;
  result:        "updated" | "unchanged" | "deleted" | "failed";
  changes?:      {
    price_lyd_before?: number;
    price_lyd_after?:  number;
    stock_before?:     string;
    stock_after?:      string;
  };
  error_message?: string;
  synced_at:     string;
}

interface SyncJobDetail extends SyncJob {
  logs: SyncLog[];
}

// ── Config ─────────────────────────────────────────────────────────────────

const STATUS_CFG: Record<SyncStatus, { label: string; cls: string; icon: React.ElementType; spin?: boolean }> = {
  running:   { label: "Running",   cls: "text-blue-400  bg-blue-900/30",   icon: Loader2,       spin: true },
  completed: { label: "Completed", cls: "text-green-400 bg-green-900/30",  icon: CheckCircle               },
  failed:    { label: "Failed",    cls: "text-red-400   bg-red-900/30",    icon: XCircle                   },
  cancelled: { label: "Cancelled", cls: "text-neutral-400 bg-neutral-800", icon: Square                    },
};

const RESULT_CFG = {
  updated:   { label: "Updated",   cls: "text-green-400",  icon: TrendingUp   },
  unchanged: { label: "No change", cls: "text-neutral-500", icon: Minus        },
  deleted:   { label: "Deleted",   cls: "text-red-400",    icon: Trash2       },
  failed:    { label: "Failed",    cls: "text-orange-400", icon: AlertCircle  },
} as const;

// ── Sub-components ─────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: SyncStatus }) {
  const c    = STATUS_CFG[status];
  const Icon = c.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-[9px] tracking-widest uppercase ${c.cls}`}>
      <Icon size={10} className={c.spin ? "animate-spin" : ""} />
      {c.label}
    </span>
  );
}

function ProgressBar({ job }: { job: SyncJob }) {
  if (!job.total) return null;
  const done = job.updated + job.unchanged + job.deleted + job.failed;
  const pct  = Math.round((done / job.total) * 100);
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-[10px] text-neutral-500 tracking-wide">
        <span>{done} / {job.total} products</span>
        <span>{pct}%</span>
      </div>
      <div className="h-1 bg-neutral-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-white transition-all duration-500 rounded-full"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function SyncCounters({ job }: { job: SyncJob }) {
  const stats = [
    { label: "Updated",   value: job.updated,   cls: "text-green-400"   },
    { label: "No change", value: job.unchanged, cls: "text-neutral-400" },
    { label: "Deleted",   value: job.deleted,   cls: "text-red-400"     },
    { label: "Failed",    value: job.failed,    cls: "text-orange-400"  },
  ];
  return (
    <div className="grid grid-cols-4 gap-3">
      {stats.map((s) => (
        <div key={s.label} className="bg-neutral-800 px-3 py-2.5">
          <p className="text-[9px] tracking-widests uppercase text-neutral-500 mb-1">{s.label}</p>
          <p className={`text-xl font-light ${s.cls}`}>{s.value}</p>
        </div>
      ))}
    </div>
  );
}

function JobRow({
  job,
  isActive,
  onRefresh,
}: {
  job: SyncJob;
  isActive: boolean;
  onRefresh: () => void;
}) {
  const [expanded, setExpanded] = useState(isActive);
  const [detail, setDetail]     = useState<SyncJobDetail | null>(null);
  const [loading, setLoading]   = useState(false);

  const fetchDetail = useCallback(async () => {
    setLoading(true);
    try {
      const res  = await adminFetch(`${API}/api/sync/${job.id}`);
      const json = await res.json();
      setDetail(json.data);
    } catch {} finally { setLoading(false); }
  }, [job.id]);

  const toggle = async () => {
    setExpanded((e) => !e);
    if (!expanded && !detail) await fetchDetail();
  };

  // Auto-refresh detail while running
  useEffect(() => {
    if (!isActive || !expanded) return;
    const t = setInterval(fetchDetail, 4000);
    return () => clearInterval(t);
  }, [isActive, expanded, fetchDetail]);

  const dur = job.completed_at
    ? Math.round((new Date(job.completed_at).getTime() - new Date(job.started_at).getTime()) / 1000)
    : null;

  return (
    <div className="border border-neutral-800 bg-neutral-900">
      {/* Header row */}
      <button
        onClick={toggle}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-neutral-800/30 transition-colors text-left"
      >
        <div className="flex items-center gap-4 flex-1 min-w-0">
          <StatusBadge status={job.status} />
          <div className="flex items-center gap-2 text-[10px] text-neutral-500 tracking-wide">
            <Clock size={11} />
            <span>{new Date(job.started_at).toLocaleString("en-GB", {
              day: "numeric", month: "short", hour: "2-digit", minute: "2-digit"
            })}</span>
            {dur !== null && <span className="text-neutral-700">· {dur}s</span>}
          </div>
          <span className={`text-[9px] tracking-widests uppercase px-1.5 py-0.5 rounded-sm ${
            job.trigger === "scheduled" ? "text-neutral-600 bg-neutral-800" : "text-blue-400 bg-blue-900/30"
          }`}>
            {job.trigger}
          </span>
        </div>

        <div className="flex items-center gap-5">
          {/* Quick counters */}
          <div className="hidden sm:flex items-center gap-4 text-[10px] tracking-wide">
            {job.updated   > 0 && <span className="text-green-400">{job.updated} updated</span>}
            {job.deleted   > 0 && <span className="text-red-400">{job.deleted} deleted</span>}
            {job.failed    > 0 && <span className="text-orange-400">{job.failed} failed</span>}
            {job.status !== "running" && <span className="text-neutral-600">{job.total} total</span>}
          </div>

          {expanded ? <ChevronUp size={13} className="text-neutral-600" /> : <ChevronDown size={13} className="text-neutral-600" />}
        </div>
      </button>

      {/* Expanded detail */}
      {expanded && (
        <div className="border-t border-neutral-800 p-5 space-y-4">
          {/* Progress (running only) */}
          {job.status === "running" && (
            <div className="space-y-3">
              <ProgressBar job={detail ?? job} />
              <div className="flex items-center justify-between">
                <SyncCounters job={detail ?? job} />
              </div>
            </div>
          )}

          {/* Final counters (completed) */}
          {job.status !== "running" && <SyncCounters job={job} />}

          {/* Error */}
          {job.error_message && (
            <div className="flex items-start gap-2 px-3 py-2.5 border border-red-800 bg-red-900/10">
              <XCircle size={12} className="text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-red-400 tracking-wide">{job.error_message}</p>
            </div>
          )}

          {/* Logs */}
          {loading && !detail && (
            <div className="flex items-center gap-2 text-[10px] text-neutral-500 py-2">
              <Loader2 size={11} className="animate-spin" /> Loading logs…
            </div>
          )}

          {detail?.logs && detail.logs.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[9px] tracking-widests uppercase text-neutral-600">Product results</p>
              <div className="max-h-64 overflow-y-auto space-y-px">
                {detail.logs
                  .filter((l) => l.result !== "unchanged") // hide unchanged by default
                  .map((log) => {
                    const cfg  = RESULT_CFG[log.result];
                    const Icon = cfg.icon;
                    return (
                      <div key={log.id} className="flex items-start gap-3 px-3 py-2 bg-neutral-800/40 hover:bg-neutral-800/70 transition-colors">
                        <Icon size={11} className={`${cfg.cls} flex-shrink-0 mt-0.5`} />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-neutral-300 tracking-wide truncate">{log.product_name}</p>
                          {log.changes?.price_lyd_before !== undefined && (
                            <p className="text-[10px] text-neutral-500 tracking-wide mt-0.5">
                              Price: {log.changes.price_lyd_before} → {log.changes.price_lyd_after} LYD
                            </p>
                          )}
                          {log.changes?.stock_before && (
                            <p className="text-[10px] text-neutral-500 tracking-wide mt-0.5">
                              Stock: {log.changes.stock_before} → {log.changes.stock_after}
                            </p>
                          )}
                          {log.error_message && (
                            <p className="text-[10px] text-orange-400 tracking-wide mt-0.5 truncate">{log.error_message}</p>
                          )}
                        </div>
                        <span className={`text-[9px] tracking-wide whitespace-nowrap ${cfg.cls}`}>{cfg.label}</span>
                      </div>
                    );
                  })}
                {detail.logs.filter((l) => l.result === "unchanged").length > 0 && (
                  <p className="text-[9px] text-neutral-700 tracking-wide px-3 py-2">
                    + {detail.logs.filter((l) => l.result === "unchanged").length} products unchanged (hidden)
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Cancel button */}
          {job.status === "running" && (
            <button
              onClick={async () => {
                if (!window.confirm("Cancel this sync? Products already processed will keep their updates.")) return;
                await adminFetch(`${API}/api/sync/cancel/${job.id}`, { method: "POST" });
                onRefresh();
              }}
              className="flex items-center gap-2 px-4 py-2 border border-red-800 text-red-400 text-[10px] tracking-widests uppercase hover:bg-red-900/20 transition-colors"
            >
              <Square size={11} /> Cancel sync
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ── Page ───────────────────────────────────────────────────────────────────

export default function AdminSyncPage() {
  const [jobs, setJobs]           = useState<SyncJob[]>([]);
  const [activeJobId, setActive]  = useState<string | null>(null);
  const [lastSync, setLastSync]   = useState<string | null>(null);
  const [loading, setLoading]     = useState(true);
  const [triggering, setTriggering] = useState(false);
  const [triggerError, setTriggerError] = useState("");
  const pollRef = useRef<ReturnType<typeof setInterval>>();

  const fetchStatus = useCallback(async () => {
    try {
      const res  = await adminFetch(`${API}/api/sync/status`);
      const json = await res.json();
      setJobs(json.jobs ?? []);
      setActive(json.active_job ?? null);
      setLastSync(json.last_sync ?? null);
    } catch {}
    finally { setLoading(false); }
  }, []);

  // Poll while a sync is active
  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  useEffect(() => {
    clearInterval(pollRef.current);
    if (activeJobId) {
      pollRef.current = setInterval(fetchStatus, 3000);
    }
    return () => clearInterval(pollRef.current);
  }, [activeJobId, fetchStatus]);

  const handleRunSync = async () => {
    setTriggering(true);
    setTriggerError("");
    try {
      const res  = await adminFetch(`${API}/api/sync/run`, { method: "POST" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to start sync");
      setActive(json.sync_job_id);
      await fetchStatus();
    } catch (err) {
      setTriggerError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setTriggering(false);
    }
  };

  const activeJob = jobs.find((j) => j.id === activeJobId);

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[10px] tracking-widests uppercase text-neutral-500">Admin</p>
          <h1 className="text-xl font-light tracking-widests uppercase">Product Sync</h1>
          <p className="text-[10px] text-neutral-500 tracking-wide mt-1">
            Auto-runs daily at 02:00 · updates price, stock, and removes deleted products
          </p>
        </div>
        <button
          onClick={fetchStatus}
          className="p-2 text-neutral-600 hover:text-white hover:bg-neutral-800 transition-colors"
        >
          <RefreshCw size={14} />
        </button>
      </div>

      {/* Status strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Last sync */}
        <div className="bg-neutral-900 border border-neutral-800 px-5 py-4">
          <p className="text-[9px] tracking-widests uppercase text-neutral-500 mb-2">Last sync</p>
          {lastSync ? (
            <>
              <p className="text-sm text-white font-light">
                {new Date(lastSync).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
              </p>
              <p className="text-[10px] text-neutral-500 tracking-wide mt-0.5">
                {new Date(lastSync).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
              </p>
            </>
          ) : (
            <p className="text-sm text-neutral-600">Never run</p>
          )}
        </div>

        {/* Current status */}
        <div className="bg-neutral-900 border border-neutral-800 px-5 py-4">
          <p className="text-[9px] tracking-widests uppercase text-neutral-500 mb-2">Status</p>
          {activeJob ? (
            <div className="space-y-2">
              <StatusBadge status={activeJob.status} />
              <ProgressBar job={activeJob} />
            </div>
          ) : (
            <p className="text-sm text-neutral-600 font-light">Idle</p>
          )}
        </div>

        {/* Next scheduled */}
        <div className="bg-neutral-900 border border-neutral-800 px-5 py-4">
          <p className="text-[9px] tracking-widests uppercase text-neutral-500 mb-2">Next scheduled</p>
          <p className="text-sm text-white font-light">
            {(() => {
              const next = new Date();
              if (next.getHours() >= 2) next.setDate(next.getDate() + 1);
              next.setHours(2, 0, 0, 0);
              return next.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
            })()}
          </p>
          <p className="text-[10px] text-neutral-500 tracking-wide mt-0.5">02:00</p>
        </div>
      </div>

      {/* Run now */}
      <div className="bg-neutral-900 border border-neutral-800 p-5 space-y-4">
        <div>
          <h2 className="text-xs tracking-widests uppercase mb-1">Manual Sync</h2>
          <p className="text-[10px] text-neutral-500 tracking-wide">
            Scrape all active products now — updates prices, stock, and deactivates any products that return 404.
          </p>
        </div>

        {triggerError && (
          <div className="flex items-start gap-2 px-3 py-2.5 border border-red-800 bg-red-900/10">
            <AlertCircle size={12} className="text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-red-400 tracking-wide">{triggerError}</p>
          </div>
        )}

        <div className="flex items-center gap-3">
          <button
            onClick={handleRunSync}
            disabled={triggering || !!activeJobId}
            className="flex items-center gap-2 bg-white text-black px-6 py-3 text-xs tracking-widests uppercase hover:bg-neutral-100 transition-colors disabled:opacity-40"
          >
            {triggering
              ? <><Loader2 size={13} className="animate-spin" /> Starting…</>
              : <><Play size={13} /> Run Sync Now</>
            }
          </button>
          {activeJobId && (
            <p className="text-[10px] text-blue-400 tracking-wide flex items-center gap-1.5">
              <Loader2 size={10} className="animate-spin" />
              Sync in progress — auto-refreshing
            </p>
          )}
        </div>

        {/* How it works */}
        <div className="border-t border-neutral-800 pt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { title: "Price sync",    body: "Re-scrapes TRY price and recalculates LYD with current exchange rate and margins" },
            { title: "Stock sync",    body: "Updates in_stock / out_of_stock / limited status from live Sephora data" },
            { title: "Delete detect", body: "Products returning 404 or 'not found' are automatically deactivated from the store" },
          ].map((tip) => (
            <div key={tip.title} className="space-y-1">
              <p className="text-[10px] tracking-widests uppercase text-neutral-400">{tip.title}</p>
              <p className="text-[10px] text-neutral-600 tracking-wide leading-relaxed">{tip.body}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Job history */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-[10px] tracking-widests uppercase text-neutral-500">Sync History</p>
          <button onClick={fetchStatus} className="p-1.5 bg-neutral-900 border border-neutral-800 text-neutral-600 hover:text-white rounded-sm transition-colors">
            <RefreshCw size={11} />
          </button>
        </div>

        {loading ? (
          <div className="flex items-center gap-2 text-[10px] text-neutral-500 py-4">
            <Loader2 size={12} className="animate-spin" /> Loading history…
          </div>
        ) : jobs.length === 0 ? (
          <div className="bg-neutral-900 border border-neutral-800 px-5 py-12 text-center">
            <p className="text-[10px] tracking-widests uppercase text-neutral-600">No sync runs yet</p>
            <p className="text-[10px] text-neutral-700 tracking-wide mt-1">First sync is scheduled for 02:00 tonight</p>
          </div>
        ) : (
          <div className="space-y-2">
            {jobs.map((job) => (
              <JobRow
                key={job.id}
                job={job}
                isActive={job.id === activeJobId}
                onRefresh={fetchStatus}
              />
            ))}
          </div>
        )}
      </div>

      {/* Link to products */}
      <div className="flex items-center gap-2 text-[10px] text-neutral-600 tracking-wide">
        <ExternalLink size={11} />
        <Link href="/admin/products" className="hover:text-neutral-400 underline underline-offset-2 transition-colors">
          View all products → deactivated products are hidden from the store automatically
        </Link>
      </div>
    </div>
  );
}
