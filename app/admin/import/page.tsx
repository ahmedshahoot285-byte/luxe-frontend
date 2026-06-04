"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import {
  Link as LinkIcon, RefreshCw, CheckCircle, XCircle,
  Loader2, Clock, ExternalLink, ChevronLeft, ChevronRight,
  AlertCircle, AlertTriangle, Info, ShieldCheck, Layers,
  LayoutGrid, ListPlus, ClipboardList,
} from "lucide-react";

import { adminFetch } from "@/lib/admin-fetch";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

// ── Types ──────────────────────────────────────────────────────────────────

type ImportJobStatus = "queued" | "processing" | "completed" | "updated" | "failed" | "skipped";
type ValidationLevel = "error" | "warning" | "info";

interface ValidationIssue {
  code:    string;
  level:   ValidationLevel;
  message: string;
  detail?: string;
}

interface UrlValidationResult {
  valid:           boolean;
  normalized_url:  string;
  issues:          ValidationIssue[];
  duplicate?:      { product_id: string; product_name: string; match_type: string };
}

interface ImportJob {
  id:            string;
  url:           string;
  status:        ImportJobStatus;
  product_name?: string;
  error_message?: string;
  created_at:    string;
  completed_at?: string;
}

interface HealthIssue {
  product_id:   string;
  product_name: string;
  price_lyd:    number;
  issues:       ValidationIssue[];
}

interface Pagination { total: number; page: number; limit: number; pages: number }

// ── Status config ──────────────────────────────────────────────────────────

const JOB_CFG: Record<ImportJobStatus, { label: string; cls: string; icon: React.ElementType }> = {
  queued:     { label: "Queued",     cls: "text-neutral-400 bg-neutral-800",    icon: Clock       },
  processing: { label: "Processing", cls: "text-blue-400 bg-blue-900/30",       icon: Loader2     },
  completed:  { label: "Imported",   cls: "text-green-400 bg-green-900/30",     icon: CheckCircle },
  updated:    { label: "Updated",    cls: "text-teal-400 bg-teal-900/30",       icon: CheckCircle },
  failed:     { label: "Failed",     cls: "text-red-400 bg-red-900/30",         icon: XCircle     },
  skipped:    { label: "Skipped",    cls: "text-yellow-400 bg-yellow-900/30",   icon: AlertCircle },
};

function JobBadge({ status }: { status: ImportJobStatus }) {
  const c = JOB_CFG[status];
  const Icon = c.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-sm text-[9px] tracking-widest uppercase ${c.cls}`}>
      <Icon size={9} className={status === "processing" ? "animate-spin" : ""} />
      {c.label}
    </span>
  );
}

// ── Validation issue display ───────────────────────────────────────────────

function IssueRow({ issue }: { issue: ValidationIssue }) {
  const cfg = {
    error:   { icon: XCircle,       cls: "text-red-400",    bg: "bg-red-900/10 border-red-800"    },
    warning: { icon: AlertTriangle, cls: "text-yellow-400", bg: "bg-yellow-900/10 border-yellow-800" },
    info:    { icon: Info,          cls: "text-blue-400",   bg: "bg-blue-900/10 border-blue-800"  },
  }[issue.level];

  const Icon = cfg.icon;
  return (
    <div className={`flex items-start gap-2.5 px-3 py-2.5 border ${cfg.bg}`}>
      <Icon size={12} className={`${cfg.cls} flex-shrink-0 mt-0.5`} />
      <div>
        <p className={`text-xs tracking-wide ${cfg.cls}`}>{issue.message}</p>
        {issue.detail && (
          <p className="text-[10px] text-neutral-500 tracking-wide mt-0.5">{issue.detail}</p>
        )}
      </div>
    </div>
  );
}

// ── URL validation panel (live check as user types) ────────────────────────

function UrlValidator({
  url,
  onValidated,
}: {
  url: string;
  onValidated: (result: UrlValidationResult | null) => void;
}) {
  const [result, setResult]   = useState<UrlValidationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const debounceRef           = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    onValidated(null);
    setResult(null);

    if (!url.trim() || url.length < 20) return;

    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const res  = await adminFetch(`${API}/api/import/validate?url=${encodeURIComponent(url.trim())}`);
        const json = await res.json();
        const data = json.data as UrlValidationResult;
        setResult(data);
        onValidated(data);
      } catch {
        setResult(null);
      } finally {
        setLoading(false);
      }
    }, 600);

    return () => clearTimeout(debounceRef.current);
  }, [url, onValidated]);

  if (!url.trim() || url.length < 20) return null;
  if (loading) return (
    <div className="flex items-center gap-2 text-[10px] text-neutral-500 tracking-wide px-1">
      <Loader2 size={11} className="animate-spin" /> Validating URL…
    </div>
  );
  if (!result) return null;

  return (
    <div className="space-y-1.5">
      {/* Normalized URL (if changed) */}
      {result.normalized_url !== url.trim() && (
        <div className="flex items-start gap-2 text-[10px] text-neutral-500 tracking-wide px-1">
          <Info size={11} className="text-blue-400 flex-shrink-0 mt-0.5" />
          <span>
            Tracking params removed →{" "}
            <span className="text-neutral-300 font-mono">{result.normalized_url}</span>
          </span>
        </div>
      )}

      {/* All issues */}
      {result.issues.map((issue, i) => (
        <IssueRow key={i} issue={issue} />
      ))}

      {/* Duplicate info */}
      {result.duplicate && (
        <div className="flex items-center justify-between px-3 py-2 border border-neutral-700 bg-neutral-800">
          <div>
            <p className="text-[10px] tracking-widest uppercase text-neutral-500 mb-0.5">Existing Product</p>
            <p className="text-xs text-white tracking-wide">{result.duplicate.product_name}</p>
          </div>
          <Link
            href={`/admin/products`}
            className="text-[10px] tracking-wide text-neutral-400 hover:text-white underline underline-offset-2"
          >
            View in products →
          </Link>
        </div>
      )}

      {/* Clean pass */}
      {result.valid && result.issues.length === 0 && (
        <div className="flex items-center gap-2 px-3 py-2 border border-green-800 bg-green-900/10">
          <ShieldCheck size={12} className="text-green-400" />
          <p className="text-xs text-green-400 tracking-wide">URL looks good — ready to import</p>
        </div>
      )}
    </div>
  );
}

// ── Active job tracker ─────────────────────────────────────────────────────

function ActiveJob({ jobId, onDone }: { jobId: string; onDone: (job: ImportJob) => void }) {
  const [job, setJob] = useState<ImportJob | null>(null);
  const timerRef      = useRef<ReturnType<typeof setInterval>>();

  useEffect(() => {
    const poll = async () => {
      try {
        const res  = await adminFetch(`${API}/api/import/${jobId}`);
        const json = await res.json();
        const j: ImportJob = json.data;
        setJob(j);
        if (["completed", "updated", "failed", "skipped"].includes(j.status)) {
          clearInterval(timerRef.current);
          onDone(j);
        }
      } catch {}
    };
    poll();
    timerRef.current = setInterval(poll, 2000);
    return () => clearInterval(timerRef.current);
  }, [jobId, onDone]);

  if (!job) return null;

  const isGood = job.status === "completed" || job.status === "updated";
  const isBad  = job.status === "failed";

  return (
    <div className={`border p-4 space-y-2 ${isBad ? "border-red-800 bg-red-900/10" : isGood ? "border-green-800 bg-green-900/10" : "border-neutral-700 bg-neutral-800/50"}`}>
      <div className="flex items-center justify-between">
        <JobBadge status={job.status} />
        {isGood && (
          <Link href="/admin/products" className="text-[10px] text-green-400 hover:text-green-300 underline underline-offset-2">
            View in products →
          </Link>
        )}
      </div>
      {job.product_name && <p className="text-sm text-white font-medium tracking-wide">{job.product_name}</p>}
      <p className="text-[10px] text-neutral-500 truncate tracking-wide">{job.url}</p>
      {job.error_message && <p className="text-[10px] text-red-400 tracking-wide">{job.error_message}</p>}
      {(job.status === "queued" || job.status === "processing") && (
        <div className="flex items-center gap-2 text-[10px] text-neutral-400">
          <Loader2 size={11} className="animate-spin" /> Scraping Sephora…
        </div>
      )}
    </div>
  );
}

// ── Health panel ───────────────────────────────────────────────────────────

function HealthPanel() {
  const [issues, setIssues]   = useState<HealthIssue[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen]       = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    adminFetch(`${API}/api/import/health`)
      .then((r) => r.json())
      .then((j) => setIssues(j.data ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [open]);

  const errors   = issues.filter((r) => r.issues.some((i) => i.level === "error"));
  const warnings = issues.filter((r) => r.issues.every((i) => i.level !== "error"));

  return (
    <div className="bg-neutral-900 border border-neutral-800">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-neutral-800/40 transition-colors"
      >
        <div className="flex items-center gap-3">
          <ShieldCheck size={14} className="text-neutral-500" />
          <p className="text-xs tracking-widest uppercase">Product Health Check</p>
        </div>
        <div className="flex items-center gap-3">
          {!open && (
            <span className="text-[10px] tracking-wide text-neutral-500">Click to audit all products</span>
          )}
          <span className="text-[10px] tracking-widests uppercase text-neutral-500">{open ? "▲" : "▼"}</span>
        </div>
      </button>

      {open && (
        <div className="border-t border-neutral-800 p-5 space-y-4">
          {loading ? (
            <div className="flex items-center gap-2 text-[10px] text-neutral-500 py-4">
              <Loader2 size={12} className="animate-spin" /> Scanning products…
            </div>
          ) : issues.length === 0 ? (
            <div className="flex items-center gap-2 py-4">
              <CheckCircle size={16} className="text-green-400" />
              <p className="text-xs text-green-400 tracking-wide">All products are healthy</p>
            </div>
          ) : (
            <>
              {/* Summary */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Products with issues", value: issues.length, cls: "text-white" },
                  { label: "Errors (blocking)",     value: errors.length,   cls: "text-red-400" },
                  { label: "Warnings",              value: warnings.length, cls: "text-yellow-400" },
                ].map((s) => (
                  <div key={s.label} className="bg-neutral-800 px-3 py-2.5">
                    <p className="text-[10px] tracking-widests uppercase text-neutral-500 mb-1">{s.label}</p>
                    <p className={`text-xl font-light ${s.cls}`}>{s.value}</p>
                  </div>
                ))}
              </div>

              {/* Issue list */}
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {issues.map((product) => (
                  <div key={product.product_id} className="border border-neutral-800 p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-medium text-white tracking-wide">{product.product_name}</p>
                      <span className="text-[10px] text-neutral-500">{Number(product.price_lyd).toFixed(0)} LYD</span>
                    </div>
                    <div className="space-y-1">
                      {product.issues.map((issue, i) => (
                        <div key={i} className="flex items-center gap-2">
                          {issue.level === "error"
                            ? <XCircle       size={11} className="text-red-400    flex-shrink-0" />
                            : issue.level === "warning"
                            ? <AlertTriangle size={11} className="text-yellow-400 flex-shrink-0" />
                            : <Info          size={11} className="text-blue-400   flex-shrink-0" />
                          }
                          <p className="text-[10px] text-neutral-400 tracking-wide">{issue.message}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

// ── Bulk URL import panel ──────────────────────────────────────────────────

interface BulkUrlItem {
  url:        string;
  status:     "queued" | "skipped" | "invalid";
  import_id?: string;
  reason?:    string;
}

interface BulkResult {
  queued:     number;
  skipped:    number;
  invalid:    number;
  results:    BulkUrlItem[];
  import_ids: string[];
}

function BulkImportPanel({ onJobsQueued }: { onJobsQueued: (ids: string[]) => void }) {
  const [open, setOpen]           = useState(false);
  const [text, setText]           = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]         = useState("");
  const [result, setResult]       = useState<BulkResult | null>(null);

  // Parse the textarea into a deduplicated URL list
  const parsedUrls = Array.from(
    new Set(
      text
        .split(/[\n,]+/)
        .map((l) => l.trim())
        .filter((l) => l.length > 0)
    )
  );

  const urlCount   = parsedUrls.length;
  const tooMany    = urlCount > 100;
  const canSubmit  = urlCount > 0 && !tooMany && !submitting;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setError("");
    setResult(null);
    try {
      const res  = await adminFetch(`${API}/api/import/bulk`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ urls: parsedUrls }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Bulk import failed");
      setResult(json);
      setText("");
      if (json.import_ids?.length) {
        onJobsQueued(json.import_ids.slice(0, 20));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const STATUS_CFG = {
    queued:  { cls: "text-green-400",  bg: "bg-green-900/20 border-green-900",  icon: CheckCircle  },
    skipped: { cls: "text-yellow-400", bg: "bg-yellow-900/20 border-yellow-900", icon: AlertCircle },
    invalid: { cls: "text-red-400",    bg: "bg-red-900/20 border-red-900",      icon: XCircle      },
  } as const;

  return (
    <div className="bg-neutral-900 border border-neutral-800">
      {/* Header / toggle */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-neutral-800/40 transition-colors"
      >
        <div className="flex items-center gap-3">
          <ListPlus size={14} className="text-neutral-500" />
          <div className="text-left">
            <p className="text-xs tracking-widests uppercase">Bulk URL Import</p>
            <p className="text-[10px] text-neutral-500 tracking-wide mt-0.5">
              Paste a list of product URLs — one per line or comma-separated — and import them all at once
            </p>
          </div>
        </div>
        <span className="text-[10px] tracking-widests uppercase text-neutral-500 flex-shrink-0 ml-4">
          {open ? "▲" : "▼"}
        </span>
      </button>

      {open && (
        <div className="border-t border-neutral-800 p-5 space-y-4">
          <form onSubmit={handleSubmit} className="space-y-3">

            {/* Textarea */}
            <div className="relative">
              <textarea
                rows={8}
                placeholder={
                  "https://www.sephora.com.tr/p/product-one/P111\nhttps://www.sephora.com.tr/p/product-two/P222\nhttps://www.sephora.com.tr/p/product-three/P333"
                }
                value={text}
                onChange={(e) => { setText(e.target.value); setError(""); setResult(null); }}
                className="w-full bg-neutral-800 border border-neutral-700 focus:border-neutral-500 text-xs text-neutral-200 placeholder:text-neutral-600 px-4 py-3 resize-y focus:outline-none tracking-wide leading-relaxed font-mono"
                spellCheck={false}
              />
              {/* Live URL counter */}
              <div className="absolute bottom-2 right-3 pointer-events-none">
                <span className={`text-[10px] tracking-wide ${tooMany ? "text-red-400" : "text-neutral-600"}`}>
                  {urlCount} / 100 URLs
                </span>
              </div>
            </div>

            {/* Parsed preview chips (when few URLs) */}
            {urlCount > 0 && urlCount <= 8 && (
              <div className="space-y-1">
                <p className="text-[9px] tracking-widests uppercase text-neutral-600">Detected URLs</p>
                <div className="flex flex-wrap gap-1.5">
                  {parsedUrls.map((u, i) => (
                    <span key={i} className="inline-flex items-center gap-1.5 px-2 py-1 bg-neutral-800 border border-neutral-700 text-[9px] text-neutral-400 font-mono max-w-[260px] truncate">
                      <LinkIcon size={9} className="flex-shrink-0 text-neutral-600" />
                      {u.replace("https://www.sephora.com.tr", "")}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Many URLs summary */}
            {urlCount > 8 && (
              <div className="flex items-center gap-2 px-3 py-2 bg-neutral-800 border border-neutral-700">
                <ClipboardList size={12} className="text-neutral-500 flex-shrink-0" />
                <p className="text-xs text-neutral-400 tracking-wide">
                  <span className="text-white">{urlCount} URLs</span> detected · duplicates removed
                </p>
              </div>
            )}

            {tooMany && (
              <div className="flex items-start gap-2 px-3 py-2.5 border border-red-800 bg-red-900/10">
                <AlertCircle size={12} className="text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-red-400 tracking-wide">
                  Maximum 100 URLs per batch. Split into multiple batches.
                </p>
              </div>
            )}

            {error && (
              <div className="flex items-start gap-2 px-3 py-2.5 border border-red-800 bg-red-900/10">
                <AlertCircle size={12} className="text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-red-400 tracking-wide">{error}</p>
              </div>
            )}

            {/* Results summary */}
            {result && (
              <div className="border border-neutral-700 bg-neutral-800/50 space-y-3 p-4">
                {/* Counters */}
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: "Queued",  value: result.queued,  cls: "text-green-400"  },
                    { label: "Skipped", value: result.skipped, cls: "text-yellow-400" },
                    { label: "Invalid", value: result.invalid, cls: "text-red-400"    },
                  ].map((s) => (
                    <div key={s.label} className="bg-neutral-900 px-3 py-2.5">
                      <p className="text-[9px] tracking-widests uppercase text-neutral-500 mb-1">{s.label}</p>
                      <p className={`text-xl font-light ${s.cls}`}>{s.value}</p>
                    </div>
                  ))}
                </div>

                {/* Per-URL breakdown (collapsed when > 10 items) */}
                {result.results.length > 0 && (
                  <div className="space-y-1 max-h-48 overflow-y-auto">
                    {result.results.map((item, i) => {
                      const cfg = STATUS_CFG[item.status];
                      const Icon = cfg.icon;
                      return (
                        <div key={i} className={`flex items-center gap-2 px-2.5 py-1.5 border ${cfg.bg}`}>
                          <Icon size={11} className={`${cfg.cls} flex-shrink-0`} />
                          <span className="text-[10px] font-mono text-neutral-400 truncate flex-1">
                            {item.url.replace("https://www.sephora.com.tr", "")}
                          </span>
                          {item.reason && (
                            <span className={`text-[9px] tracking-wide whitespace-nowrap ${cfg.cls}`}>
                              {item.reason}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {result.queued > 20 && (
                  <p className="text-[10px] text-neutral-500 tracking-wide">
                    Showing progress for first 20 jobs in the tracker below.
                  </p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={!canSubmit}
              className="flex items-center gap-2 bg-white text-black px-6 py-3 text-xs tracking-widests uppercase hover:bg-neutral-100 transition-colors disabled:opacity-40"
            >
              {submitting
                ? <><Loader2 size={13} className="animate-spin" /> Importing {urlCount} URLs…</>
                : <><ListPlus size={13} /> Import {urlCount > 0 ? urlCount : ""} URLs</>
              }
            </button>
          </form>

          {/* Tips row */}
          <div className="border-t border-neutral-800 pt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { title: "One per line",     body: "Paste URLs separated by newlines or commas — duplicates are removed automatically" },
              { title: "Each validated",   body: "Wrong domain, category pages, and already-imported products are reported per URL" },
              { title: "All background",   body: "Up to 100 URLs queued at once — all run in the background, no browser timeout" },
            ].map((tip) => (
              <div key={tip.title} className="space-y-1">
                <p className="text-[10px] tracking-widests uppercase text-neutral-400">{tip.title}</p>
                <p className="text-[10px] text-neutral-600 tracking-wide leading-relaxed">{tip.body}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Catalog import panel ───────────────────────────────────────────────────

interface CatalogResult {
  catalog_job_id: string;
  queued:         number;
  skipped:        number;
  total_found:    number;
  scraped_pages:  number;
  total_pages:    number;
  import_ids:     string[];
}

function CatalogImportPanel({ onJobsQueued }: { onJobsQueued: (ids: string[]) => void }) {
  const [open, setOpen]           = useState(false);
  const [url, setUrl]             = useState("");
  const [maxPages, setMaxPages]   = useState(5);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]         = useState("");
  const [result, setResult]       = useState<CatalogResult | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;
    setSubmitting(true);
    setError("");
    setResult(null);
    try {
      const res  = await adminFetch(`${API}/api/import/catalog`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ url: url.trim(), max_pages: maxPages }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Catalog import failed");
      setResult(json);
      setUrl("");
      // Start tracking all import jobs (first 20 max, to avoid flooding the UI)
      if (json.import_ids?.length) {
        onJobsQueued(json.import_ids.slice(0, 20));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-neutral-900 border border-neutral-800">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-neutral-800/40 transition-colors"
      >
        <div className="flex items-center gap-3">
          <LayoutGrid size={14} className="text-neutral-500" />
          <div className="text-left">
            <p className="text-xs tracking-widests uppercase">Bulk Catalog Import</p>
            <p className="text-[10px] text-neutral-500 tracking-wide mt-0.5">
              Paste a Sephora category or brand URL — all products across multiple pages will be queued automatically
            </p>
          </div>
        </div>
        <span className="text-[10px] tracking-widests uppercase text-neutral-500 flex-shrink-0 ml-4">{open ? "▲" : "▼"}</span>
      </button>

      {open && (
        <div className="border-t border-neutral-800 p-5 space-y-4">
          <form onSubmit={handleSubmit} className="space-y-3">
            {/* Category URL */}
            <div className="flex items-center gap-3 bg-neutral-800 px-4 py-3 border border-neutral-700 focus-within:border-neutral-500 transition-colors">
              <Layers size={14} className="text-neutral-500 flex-shrink-0" />
              <input
                type="text"
                placeholder="https://www.sephora.com.tr/c/yuz-bakim or /brands/lancome"
                value={url}
                onChange={(e) => { setUrl(e.target.value); setError(""); setResult(null); }}
                className="flex-1 bg-transparent text-xs text-neutral-200 placeholder:text-neutral-600 focus:outline-none tracking-wide"
              />
            </div>

            {/* Max pages */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <label className="text-[10px] tracking-widests uppercase text-neutral-500 whitespace-nowrap">
                  Max pages:
                </label>
                <div className="flex items-center gap-1">
                  {[1, 3, 5, 10, 20].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setMaxPages(n)}
                      className={`px-2.5 py-1 text-[9px] tracking-widests uppercase rounded-sm transition-colors ${
                        maxPages === n ? "bg-white text-black" : "bg-neutral-800 text-neutral-500 hover:bg-neutral-700"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={maxPages}
                    onChange={(e) => setMaxPages(Number(e.target.value))}
                    className="w-14 bg-neutral-800 text-xs text-neutral-300 px-2 py-1 border border-neutral-700 focus:outline-none focus:border-neutral-500 text-center"
                  />
                </div>
              </div>
              <p className="text-[10px] text-neutral-600 tracking-wide">
                ~24 products/page · max {maxPages * 24} products
              </p>
            </div>

            {error && (
              <div className="flex items-start gap-2 px-3 py-2.5 border border-red-800 bg-red-900/10">
                <AlertCircle size={12} className="text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-red-400 tracking-wide">{error}</p>
              </div>
            )}

            {result && (
              <div className="border border-green-800 bg-green-900/10 p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <CheckCircle size={14} className="text-green-400" />
                  <p className="text-xs text-green-400 tracking-wide font-medium">
                    Catalog scraped — {result.queued} products queued
                  </p>
                </div>
                <div className="grid grid-cols-4 gap-3 pt-1">
                  {[
                    { label: "Pages scraped",   value: `${result.scraped_pages} / ${result.total_pages}` },
                    { label: "Products found",  value: result.total_found },
                    { label: "Queued",          value: result.queued },
                    { label: "Skipped (exist)", value: result.skipped },
                  ].map((s) => (
                    <div key={s.label} className="bg-neutral-800/50 px-2.5 py-2">
                      <p className="text-[9px] tracking-widests uppercase text-neutral-500 mb-1">{s.label}</p>
                      <p className="text-sm font-light text-white">{s.value}</p>
                    </div>
                  ))}
                </div>
                {result.queued > 20 && (
                  <p className="text-[10px] text-neutral-500 tracking-wide">
                    Showing progress for first 20 jobs below. All {result.queued} are processing in the background.
                  </p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || !url.trim()}
              className="flex items-center gap-2 bg-white text-black px-6 py-3 text-xs tracking-widests uppercase hover:bg-neutral-100 transition-colors disabled:opacity-40"
            >
              {submitting ? <Loader2 size={13} className="animate-spin" /> : <LayoutGrid size={13} />}
              {submitting ? "Scraping catalog…" : "Import Entire Category"}
            </button>
          </form>

          {/* How it works */}
          <div className="border-t border-neutral-800 pt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { title: "Multi-page crawl",  body: "Paginates through all pages up to your limit, following next-page links automatically" },
              { title: "Dedup on import",   body: "Products already in the catalog are skipped — only new ones are queued" },
              { title: "Background queue",  body: "Each product import runs in the background — no request timeouts" },
            ].map((tip) => (
              <div key={tip.title} className="space-y-1">
                <p className="text-[10px] tracking-widests uppercase text-neutral-400">{tip.title}</p>
                <p className="text-[10px] text-neutral-600 tracking-wide leading-relaxed">{tip.body}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Page ───────────────────────────────────────────────────────────────────

export default function AdminImportPage() {
  const [url, setUrl]               = useState("");
  const [validation, setValidation] = useState<UrlValidationResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [activeJobs, setActiveJobs] = useState<string[]>([]);
  const [jobs, setJobs]             = useState<ImportJob[]>([]);
  const [pagination, setPag]        = useState<Pagination | null>(null);
  const [page, setPage]             = useState(1);
  const [histLoading, setHistLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<ImportJobStatus | "">("");
  const inputRef = useRef<HTMLInputElement>(null);

  const fetchHistory = useCallback(async () => {
    setHistLoading(true);
    try {
      const p = new URLSearchParams({ page: String(page), limit: "15" });
      if (statusFilter) p.set("status", statusFilter);
      const res  = await adminFetch(`${API}/api/import?${p}`);
      const json = await res.json();
      setJobs(json.data ?? []);
      setPag(json.pagination ?? null);
    } catch { setJobs([]); }
    finally { setHistLoading(false); }
  }, [page, statusFilter]);

  useEffect(() => { fetchHistory(); }, [fetchHistory]);

  const hasBlockingError = validation?.valid === false &&
    validation.issues.some((i) => i.level === "error");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (hasBlockingError) return;
    const trimmed = (validation?.normalized_url ?? url).trim();
    if (!trimmed) return;

    setSubmitting(true);
    setSubmitError("");
    try {
      const res  = await adminFetch(`${API}/api/import`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: trimmed }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Import failed");

      const importId: string | undefined = json.import_id;
      if (importId) {
        setActiveJobs((prev) => [...prev, importId]);
      }
      setUrl("");
      setValidation(null);
      inputRef.current?.focus();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const handleJobDone = useCallback((job: ImportJob) => {
    setActiveJobs((prev) => prev.filter((id) => id !== job.id));
    fetchHistory();
  }, [fetchHistory]);

  const handleCatalogJobsQueued = useCallback((ids: string[]) => {
    setActiveJobs((prev) => [...prev, ...ids.filter((id) => !prev.includes(id))]);
    fetchHistory();
  }, [fetchHistory]);

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div>
        <p className="text-[10px] tracking-widests uppercase text-neutral-500">Admin</p>
        <h1 className="text-xl font-light tracking-widests uppercase">Import Products</h1>
      </div>

      {/* URL form */}
      <div className="bg-neutral-900 border border-neutral-800 p-6 space-y-5">
        <div>
          <h2 className="text-xs tracking-widests uppercase mb-1">Sephora Turkey URL</h2>
          <p className="text-[10px] text-neutral-500 tracking-wide">
            URL is validated before import — duplicates, category pages, and broken links are caught automatically.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className={`flex items-center gap-3 bg-neutral-800 px-4 py-3 border transition-colors ${
            hasBlockingError
              ? "border-red-700 focus-within:border-red-500"
              : validation?.valid
              ? "border-green-700 focus-within:border-green-500"
              : "border-neutral-700 focus-within:border-neutral-500"
          }`}>
            <LinkIcon size={14} className="text-neutral-500 flex-shrink-0" />
            <input
              ref={inputRef}
              type="text"
              placeholder="https://www.sephora.com.tr/p/..."
              value={url}
              onChange={(e) => { setUrl(e.target.value); setSubmitError(""); }}
              className="flex-1 bg-transparent text-xs text-neutral-200 placeholder:text-neutral-600 focus:outline-none tracking-wide"
            />
            {validation?.valid && <ShieldCheck size={14} className="text-green-400 flex-shrink-0" />}
            {hasBlockingError  && <XCircle     size={14} className="text-red-400 flex-shrink-0" />}
          </div>

          {/* Live validation results */}
          <UrlValidator url={url} onValidated={setValidation} />

          {submitError && (
            <div className="flex items-start gap-2 px-3 py-2.5 border border-red-800 bg-red-900/10">
              <AlertCircle size={12} className="text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-red-400 tracking-wide">{submitError}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || hasBlockingError || !url.trim()}
            className="flex items-center gap-2 bg-white text-black px-6 py-3 text-xs tracking-widests uppercase hover:bg-neutral-100 transition-colors disabled:opacity-40 whitespace-nowrap"
          >
            {submitting ? <Loader2 size={13} className="animate-spin" /> : <LinkIcon size={13} />}
            {submitting ? "Importing…" : "Import Product"}
          </button>
        </form>

        {/* Tips */}
        <div className="border-t border-neutral-800 pt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { title: "Auto-validated",  body: "Wrong domain, category pages and duplicates are blocked before scraping" },
            { title: "URL cleaned",     body: "Tracking params (utm_source, fbclid…) are stripped automatically" },
            { title: "SKU deduplication", body: "Duplicate detection checks URL, SKU code, and product name" },
          ].map((tip) => (
            <div key={tip.title} className="space-y-1">
              <p className="text-[10px] tracking-widests uppercase text-neutral-400">{tip.title}</p>
              <p className="text-[10px] text-neutral-600 tracking-wide leading-relaxed">{tip.body}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Bulk URL import */}
      <BulkImportPanel onJobsQueued={handleCatalogJobsQueued} />

      {/* Catalog bulk import */}
      <CatalogImportPanel onJobsQueued={handleCatalogJobsQueued} />

      {/* Active jobs */}
      {activeJobs.length > 0 && (
        <div className="space-y-3">
          <p className="text-[10px] tracking-widests uppercase text-neutral-500">In Progress</p>
          {activeJobs.map((id) => (
            <ActiveJob key={id} jobId={id} onDone={handleJobDone} />
          ))}
        </div>
      )}

      {/* Health check accordion */}
      <HealthPanel />

      {/* Import history */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-[10px] tracking-widests uppercase text-neutral-500">Import History</p>
          <div className="flex gap-1.5 flex-wrap">
            {(["", "completed", "updated", "failed", "skipped", "processing"] as const).map((s) => (
              <button key={s} onClick={() => { setStatusFilter(s); setPage(1); }}
                className={`px-2.5 py-1 text-[9px] tracking-widests uppercase rounded-sm transition-colors ${
                  statusFilter === s ? "bg-white text-black" : "bg-neutral-800 text-neutral-500 hover:bg-neutral-700"
                }`}>
                {s === "" ? "All" : s}
              </button>
            ))}
            <button onClick={fetchHistory} className="p-1.5 bg-neutral-800 text-neutral-500 hover:text-white rounded-sm">
              <RefreshCw size={11} />
            </button>
          </div>
        </div>

        <div className="bg-neutral-900 border border-neutral-800 overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-neutral-800">
                {["Product", "URL", "Status", "Date", ""].map((h) => (
                  <th key={h} className="text-left text-[9px] tracking-widests uppercase text-neutral-600 px-4 py-3 font-normal">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/50">
              {histLoading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 5 }).map((_, j) => (
                      <td key={j} className="px-4 py-4">
                        <div className="h-3 bg-neutral-800 rounded animate-pulse w-24" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : jobs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center">
                    <p className="text-[10px] tracking-widests uppercase text-neutral-600">No imports yet</p>
                  </td>
                </tr>
              ) : jobs.map((job) => (
                <tr key={job.id} className="hover:bg-neutral-800/30 transition-colors">
                  <td className="px-4 py-3">
                    <p className="text-xs text-white tracking-wide max-w-[200px] truncate">
                      {job.product_name ?? <span className="text-neutral-600 italic">—</span>}
                    </p>
                    {job.error_message && (
                      <p className="text-[10px] text-red-400 tracking-wide mt-0.5 max-w-[200px] truncate">{job.error_message}</p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-[10px] text-neutral-500 tracking-wide max-w-[180px] truncate">{job.url}</p>
                  </td>
                  <td className="px-4 py-3"><JobBadge status={job.status} /></td>
                  <td className="px-4 py-3">
                    <p className="text-[10px] text-neutral-500 whitespace-nowrap">
                      {new Date(job.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <a href={job.url} target="_blank" rel="noopener noreferrer"
                      className="p-1.5 text-neutral-600 hover:text-white hover:bg-neutral-700 rounded transition-colors inline-block">
                      <ExternalLink size={12} />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {pagination && pagination.pages > 1 && (
          <div className="flex items-center justify-between">
            <p className="text-[10px] tracking-widests uppercase text-neutral-500">
              Page {pagination.page} of {pagination.pages}
            </p>
            <div className="flex gap-2">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1}
                className="p-2 bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-600 transition-colors disabled:opacity-30">
                <ChevronLeft size={12} />
              </button>
              <button onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))} disabled={page >= pagination.pages}
                className="p-2 bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-600 transition-colors disabled:opacity-30">
                <ChevronRight size={12} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
