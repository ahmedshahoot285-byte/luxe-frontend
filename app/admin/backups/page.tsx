"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Database, Package, Download, Play, Clock,
  CheckCircle2, XCircle, Loader2, HardDrive, RefreshCw, AlertTriangle,
} from "lucide-react";
import { adminFetch } from "@/lib/admin-fetch";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

// ── Types ──────────────────────────────────────────────────────────────────

interface BackupRun {
  id:                  string;
  triggered_by:        string;
  started_at:          string;
  finished_at:         string | null;
  status:              "running" | "completed" | "failed";
  db_file:             string | null;
  db_size_bytes:       number | null;
  products_file:       string | null;
  products_count:      number | null;
  products_size_bytes: number | null;
  error:               string | null;
  retain_until:        string;
}

interface Meta {
  total: number;
  active_backup_id: string | null;
}

// ── Helpers ────────────────────────────────────────────────────────────────

function fmt(bytes: number | null): string {
  if (!bytes) return "—";
  if (bytes < 1024)          return `${bytes} B`;
  if (bytes < 1024 * 1024)   return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function elapsed(start: string, end: string | null): string {
  if (!end) return "—";
  const ms = new Date(end).getTime() - new Date(start).getTime();
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleString("en-GB", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

/** Next 03:00 countdown */
function nextBackupIn(): string {
  const now  = new Date();
  const next = new Date(now);
  next.setHours(3, 0, 0, 0);
  if (next <= now) next.setDate(next.getDate() + 1);
  const ms = next.getTime() - now.getTime();
  const h  = Math.floor(ms / 3_600_000);
  const m  = Math.floor((ms % 3_600_000) / 60_000);
  return `${h}h ${m}m`;
}

// ── Status badge ───────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: BackupRun["status"] }) {
  if (status === "completed")
    return (
      <span className="inline-flex items-center gap-1 text-[10px] tracking-widest uppercase text-emerald-600">
        <CheckCircle2 size={11} /> Completed
      </span>
    );
  if (status === "running")
    return (
      <span className="inline-flex items-center gap-1 text-[10px] tracking-widest uppercase text-amber-400">
        <Loader2 size={11} className="animate-spin" /> Running
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1 text-[10px] tracking-widest uppercase text-red-400">
      <XCircle size={11} /> Failed
    </span>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────

export default function BackupsPage() {
  const [runs,        setRuns]        = useState<BackupRun[]>([]);
  const [meta,        setMeta]        = useState<Meta>({ total: 0, active_backup_id: null });
  const [loading,     setLoading]     = useState(true);
  const [running,     setRunning]     = useState(false);
  const [error,       setError]       = useState<string | null>(null);
  const [downloading, setDownloading] = useState<string | null>(null); // "<id>-database" | "<id>-products"
  const [countdown,   setCountdown]   = useState(nextBackupIn());

  // ── Fetch ──────────────────────────────────────────────────────────────
  const load = useCallback(async () => {
    try {
      const res  = await adminFetch(`${API}/api/backups?limit=20`);
      const json = await res.json();
      if (json.success) {
        setRuns(json.data);
        setMeta(json.meta);
        setError(null);
      } else {
        setError(json.error ?? "Failed to load backups");
      }
    } catch {
      setError("Cannot reach the API — is the backend running?");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  // Poll every 3 s while a backup is active
  useEffect(() => {
    if (!meta.active_backup_id) return;
    const t = setInterval(load, 3000);
    return () => clearInterval(t);
  }, [meta.active_backup_id, load]);

  // Live countdown
  useEffect(() => {
    const t = setInterval(() => setCountdown(nextBackupIn()), 60_000);
    return () => clearInterval(t);
  }, []);

  // ── Trigger manual backup ─────────────────────────────────────────────
  const handleRunNow = async () => {
    if (running || meta.active_backup_id) return;
    setRunning(true);
    setError(null);
    try {
      const res  = await adminFetch(`${API}/api/backups/run`, { method: "POST" });
      const json = await res.json();
      if (json.success) {
        setMeta((m) => ({ ...m, active_backup_id: json.backup_run_id }));
        await load();
      } else {
        setError(json.error ?? "Failed to start backup");
      }
    } catch {
      setError("Cannot reach the API — is the backend running?");
    } finally {
      setRunning(false);
    }
  };

  // ── Download via fetch + blob so auth headers work ────────────────────
  const handleDownload = async (id: string, type: "database" | "products") => {
    const key = `${id}-${type}`;
    if (downloading === key) return;
    setDownloading(key);
    try {
      const res = await adminFetch(`${API}/api/backups/${id}/download?type=${type}`);
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        setError((json as { error?: string }).error ?? `Download failed (${res.status})`);
        return;
      }
      // Extract filename from Content-Disposition or build one
      const cd       = res.headers.get("content-disposition") ?? "";
      const match    = cd.match(/filename="?([^";\n]+)"?/);
      const filename = match?.[1] ?? `${type}-backup-${id}.json`;

      const blob = await res.blob();
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement("a");
      a.href     = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      setError("Download failed — is the backend running?");
    } finally {
      setDownloading(null);
    }
  };

  // ── Stats ─────────────────────────────────────────────────────────────
  const completed    = runs.filter((r) => r.status === "completed");
  const totalDbBytes = completed.reduce((s, r) => s + (r.db_size_bytes ?? 0), 0);
  const totalPrBytes = completed.reduce((s, r) => s + (r.products_size_bytes ?? 0), 0);
  const lastRun      = completed[0];

  return (
    <div className="space-y-8">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[10px] tracking-widest uppercase text-neutral-500 mb-1">System</p>
          <h1 className="text-xl font-light tracking-widest uppercase">Backups</h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={load}
            className="p-2 text-neutral-500 hover:text-white transition-colors"
            title="Refresh"
          >
            <RefreshCw size={14} />
          </button>
          <button
            onClick={handleRunNow}
            disabled={running || !!meta.active_backup_id}
            className="flex items-center gap-2 px-5 py-2.5 bg-white text-black text-[11px]
                       tracking-widest uppercase transition-all duration-200
                       hover:bg-neutral-200 active:scale-[0.98]
                       disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {running || meta.active_backup_id ? (
              <Loader2 size={13} className="animate-spin" />
            ) : (
              <Play size={13} />
            )}
            {meta.active_backup_id ? "Running…" : "Run Now"}
          </button>
        </div>
      </div>

      {/* Error banner */}
      {error && (
        <div className="flex items-start gap-3 border border-red-500/30 bg-red-500/10 px-5 py-4 text-sm text-red-400">
          <AlertTriangle size={15} className="mt-0.5 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-[11px] tracking-wide">{error}</p>
          </div>
          <button
            onClick={() => setError(null)}
            className="text-red-400/60 hover:text-red-400 transition-colors text-xs"
          >
            ✕
          </button>
        </div>
      )}

      {/* Stats strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          {
            icon: Clock,
            label: "Next Backup",
            value: countdown,
            sub: "Daily at 03:00",
          },
          {
            icon: CheckCircle2,
            label: "Total Runs",
            value: String(meta.total),
            sub: `${completed.length} completed`,
          },
          {
            icon: Database,
            label: "DB Storage",
            value: fmt(totalDbBytes),
            sub: "Across all runs",
          },
          {
            icon: Package,
            label: "Last Backup",
            value: lastRun ? fmtDate(lastRun.started_at).split(",")[0] : "Never",
            sub: lastRun ? elapsed(lastRun.started_at, lastRun.finished_at) : "—",
          },
        ].map((card) => (
          <div
            key={card.label}
            className="bg-neutral-900 border border-neutral-800 px-5 py-4 space-y-2"
          >
            <div className="flex items-center gap-2 text-neutral-500">
              <card.icon size={13} />
              <span className="text-[10px] tracking-widest uppercase">{card.label}</span>
            </div>
            <p className="text-xl font-light tracking-wide">{card.value}</p>
            <p className="text-[10px] text-neutral-600 tracking-wide">{card.sub}</p>
          </div>
        ))}
      </div>

      {/* Storage breakdown — only when there's data */}
      {completed.length > 0 && (
        <div className="bg-neutral-900 border border-neutral-800 px-6 py-4">
          <p className="text-[10px] tracking-widest uppercase text-neutral-500 mb-4">
            Storage Breakdown
          </p>
          <div className="flex flex-wrap gap-8">
            <div className="flex items-center gap-3">
              <Database size={14} className="text-neutral-400" />
              <div>
                <p className="text-sm font-light">{fmt(totalDbBytes)}</p>
                <p className="text-[10px] text-neutral-500 tracking-wide">Database snapshots</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Package size={14} className="text-neutral-400" />
              <div>
                <p className="text-sm font-light">{fmt(totalPrBytes)}</p>
                <p className="text-[10px] text-neutral-500 tracking-wide">Product exports</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <HardDrive size={14} className="text-neutral-400" />
              <div>
                <p className="text-sm font-light">{fmt(totalDbBytes + totalPrBytes)}</p>
                <p className="text-[10px] text-neutral-500 tracking-wide">Total on disk</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Runs table */}
      <div className="bg-neutral-900 border border-neutral-800">
        <div className="px-6 py-4 border-b border-neutral-800 flex items-center justify-between">
          <p className="text-[11px] tracking-widest uppercase font-medium">Backup History</p>
          <p className="text-[10px] text-neutral-600 tracking-wide">{meta.total} total</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 size={18} className="animate-spin text-neutral-600" />
          </div>
        ) : runs.length === 0 ? (
          <div className="text-center py-16 space-y-3">
            <Database size={32} strokeWidth={1} className="mx-auto text-neutral-700" />
            <p className="text-[11px] tracking-widest uppercase text-neutral-600">No backups yet</p>
            <p className="text-xs text-neutral-700 tracking-wide">
              First backup runs automatically at 03:00, or click Run Now above.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-neutral-800">
                  {["Date", "Trigger", "Status", "DB Size", "Products", "Duration", "Actions"].map((h) => (
                    <th
                      key={h}
                      className="px-5 py-3 text-left text-[10px] tracking-widest uppercase
                                 text-neutral-500 font-normal whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800/60">
                {runs.map((run) => (
                  <tr
                    key={run.id}
                    className={`transition-colors hover:bg-neutral-800/30
                      ${run.status === "running" ? "bg-amber-500/5" : ""}`}
                  >
                    <td className="px-5 py-3.5 whitespace-nowrap text-neutral-300">
                      {fmtDate(run.started_at)}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-[10px] tracking-widest uppercase text-neutral-500">
                        {run.triggered_by}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={run.status} />
                      {run.error && (
                        <p className="text-[10px] text-red-400 mt-0.5 max-w-[200px] truncate" title={run.error}>
                          {run.error}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-neutral-400">
                      <div className="flex items-center gap-1.5">
                        <Database size={11} className="text-neutral-600" />
                        {fmt(run.db_size_bytes)}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-neutral-400">
                      <div className="flex items-center gap-1.5">
                        <Package size={11} className="text-neutral-600" />
                        {run.products_count != null
                          ? `${run.products_count} rows · ${fmt(run.products_size_bytes)}`
                          : "—"}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-neutral-500">
                      {elapsed(run.started_at, run.finished_at)}
                    </td>
                    <td className="px-5 py-3.5">
                      {run.status === "completed" ? (
                        <div className="flex items-center gap-2">
                          {(["database", "products"] as const).map((type) => {
                            const key  = `${run.id}-${type}`;
                            const busy = downloading === key;
                            return (
                              <button
                                key={type}
                                onClick={() => handleDownload(run.id, type)}
                                disabled={busy}
                                title={`Download ${type} backup`}
                                className="flex items-center gap-1 px-2.5 py-1.5 border border-neutral-700
                                           text-[10px] tracking-widest uppercase text-neutral-400
                                           hover:border-neutral-500 hover:text-white transition-colors
                                           disabled:opacity-40 disabled:cursor-not-allowed"
                              >
                                {busy
                                  ? <Loader2 size={10} className="animate-spin" />
                                  : <Download size={10} />
                                }
                                {type === "database" ? "DB" : "Products"}
                              </button>
                            );
                          })}
                        </div>
                      ) : run.status === "running" ? (
                        <span className="text-[10px] text-amber-400 tracking-widest uppercase">
                          In progress…
                        </span>
                      ) : (
                        <span className="text-[10px] text-neutral-700">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="text-[10px] text-neutral-700 tracking-wide">
        Backups are retained for{" "}
        <span className="text-neutral-500">30 days</span> then deleted automatically.
        Configure with <code className="text-neutral-500">BACKUP_RETAIN_DAYS</code> env var.
      </p>
    </div>
  );
}
