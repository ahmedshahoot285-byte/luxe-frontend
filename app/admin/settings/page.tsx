"use client";

import { useEffect, useState, useCallback } from "react";
import {
  RefreshCw, Save, TrendingUp, Calculator,
  Package, AlertCircle, CheckCircle, Loader2,
} from "lucide-react";

import { adminFetch } from "@/lib/admin-fetch";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

// ── Types ──────────────────────────────────────────────────────────────────

interface SettingEntry {
  value:       unknown;
  description: string;
  updated_at:  string;
}

interface Settings { [key: string]: SettingEntry }

interface PriceBreakdown {
  try_price:       number;
  category:        string;
  exchange_rate:   number;
  shipping_cost:   number;
  profit_margin:   number;
  base_lyd:        number;
  with_shipping:   number;
  with_margin:     number;
  final_price_lyd: number;
}

// ── Helpers ────────────────────────────────────────────────────────────────

function num(v: unknown): number {
  return typeof v === "number" ? v : parseFloat(String(v)) || 0;
}

function pct(v: unknown): string {
  return `${(num(v) * 100).toFixed(0)}%`;
}

// ── Toast ──────────────────────────────────────────────────────────────────

function Toast({ msg, type }: { msg: string; type: "ok" | "err" }) {
  return (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 shadow-lg text-xs tracking-wide ${
      type === "ok" ? "bg-green-900 text-green-300 border border-green-700" : "bg-red-900 text-red-300 border border-red-700"
    }`}>
      {type === "ok" ? <CheckCircle size={13} /> : <AlertCircle size={13} />}
      {msg}
    </div>
  );
}

// ── Exchange rate card ─────────────────────────────────────────────────────

function ExchangeCard({
  rate,
  lastFetch,
  onRefresh,
  onManualSave,
}: {
  rate: number;
  lastFetch?: string;
  onRefresh: () => Promise<void>;
  onManualSave: (rate: number) => Promise<void>;
}) {
  const [refreshing, setRefreshing] = useState(false);
  const [manual, setManual]         = useState(String(rate));
  const [saving, setSaving]         = useState(false);

  const doRefresh = async () => {
    setRefreshing(true);
    await onRefresh();
    setRefreshing(false);
  };

  const doSave = async () => {
    const v = parseFloat(manual);
    if (!v || v <= 0) return;
    setSaving(true);
    await onManualSave(v);
    setSaving(false);
  };

  return (
    <div className="bg-neutral-900 border border-neutral-800 p-6 space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[10px] tracking-widests uppercase text-neutral-500 mb-1">Exchange Rate</p>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-light tracking-widests">{rate.toFixed(4)}</span>
            <span className="text-xs text-neutral-500 tracking-wide">LYD / TRY</span>
          </div>
          {lastFetch && (
            <p className="text-[10px] text-neutral-600 tracking-wide mt-1">
              Last fetched: {new Date(lastFetch).toLocaleString("en-GB")}
            </p>
          )}
        </div>
        <button
          onClick={doRefresh}
          disabled={refreshing}
          className="flex items-center gap-2 bg-white text-black px-4 py-2 text-[10px] tracking-widests uppercase hover:bg-neutral-100 transition-colors disabled:opacity-50"
        >
          <RefreshCw size={11} className={refreshing ? "animate-spin" : ""} />
          {refreshing ? "Fetching…" : "Fetch Live Rate"}
        </button>
      </div>

      <div className="border-t border-neutral-800 pt-4 space-y-3">
        <p className="text-[10px] tracking-widests uppercase text-neutral-500">Manual Override</p>
        <div className="flex gap-3">
          <input
            type="number"
            step="0.0001"
            min="0.001"
            value={manual}
            onChange={(e) => setManual(e.target.value)}
            className="flex-1 bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm text-white focus:outline-none focus:border-neutral-500 transition-colors"
            placeholder="e.g. 0.1450"
          />
          <button
            onClick={doSave}
            disabled={saving}
            className="px-4 py-2 border border-neutral-700 text-xs tracking-widests uppercase text-neutral-300 hover:border-neutral-500 hover:text-white transition-colors disabled:opacity-40 flex items-center gap-2"
          >
            {saving ? <Loader2 size={11} className="animate-spin" /> : <Save size={11} />}
            Save
          </button>
        </div>
        <p className="text-[10px] text-neutral-600 tracking-wide">
          Use this if the live API rate doesn't match Libyan market rate.
        </p>
      </div>
    </div>
  );
}

// ── Margin card ────────────────────────────────────────────────────────────

const CATEGORIES = [
  { key: "profit_margin_makeup",    label: "Makeup",    icon: "💄" },
  { key: "profit_margin_skincare",  label: "Skincare",  icon: "🧴" },
  { key: "profit_margin_fragrance", label: "Fragrance", icon: "🌸" },
  { key: "profit_margin_haircare",  label: "Haircare",  icon: "💇" },
];

function MarginsCard({
  settings,
  onSave,
}: {
  settings: Settings;
  onSave: (key: string, value: number) => Promise<void>;
}) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<string | null>(null);

  useEffect(() => {
    const init: Record<string, string> = {};
    for (const cat of CATEGORIES) {
      init[cat.key] = String(Math.round(num(settings[cat.key]?.value) * 100));
    }
    setValues(init);
  }, [settings]);

  const handleSave = async (key: string) => {
    const pct = parseFloat(values[key]);
    if (isNaN(pct)) return;
    setSaving(key);
    await onSave(key, pct / 100);
    setSaving(null);
  };

  return (
    <div className="bg-neutral-900 border border-neutral-800 p-6 space-y-5">
      <div>
        <p className="text-[10px] tracking-widests uppercase text-neutral-500 mb-1">Profit Margins</p>
        <p className="text-[10px] text-neutral-600 tracking-wide">Per-category margin added on top of cost + shipping.</p>
      </div>

      <div className="space-y-4">
        {CATEGORIES.map((cat) => (
          <div key={cat.key} className="flex items-center gap-4">
            <span className="text-lg w-7">{cat.icon}</span>
            <div className="flex-1">
              <p className="text-xs tracking-wide text-neutral-300 mb-1.5">{cat.label}</p>
              <input
                type="range"
                min="5"
                max="100"
                step="5"
                value={values[cat.key] ?? "35"}
                onChange={(e) => setValues((v) => ({ ...v, [cat.key]: e.target.value }))}
                className="w-full accent-white"
              />
            </div>
            <div className="flex items-center gap-2 w-28">
              <input
                type="number"
                min="1"
                max="200"
                value={values[cat.key] ?? ""}
                onChange={(e) => setValues((v) => ({ ...v, [cat.key]: e.target.value }))}
                className="w-14 bg-neutral-800 border border-neutral-700 px-2 py-1 text-xs text-white text-right focus:outline-none focus:border-neutral-500"
              />
              <span className="text-xs text-neutral-500">%</span>
              <button
                onClick={() => handleSave(cat.key)}
                disabled={saving === cat.key}
                className="p-1.5 bg-neutral-800 text-neutral-400 hover:text-white hover:bg-neutral-700 transition-colors disabled:opacity-40"
              >
                {saving === cat.key ? <Loader2 size={11} className="animate-spin" /> : <Save size={11} />}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Shipping card ──────────────────────────────────────────────────────────

function ShippingCard({
  shippingCost,
  freeThreshold,
  onSave,
}: {
  shippingCost: number;
  freeThreshold: number;
  onSave: (key: string, value: number) => Promise<void>;
}) {
  const [cost, setCost]       = useState(String(shippingCost));
  const [thresh, setThresh]   = useState(String(freeThreshold));
  const [saving, setSaving]   = useState<string | null>(null);

  useEffect(() => {
    setCost(String(shippingCost));
    setThresh(String(freeThreshold));
  }, [shippingCost, freeThreshold]);

  const save = async (key: string, val: string) => {
    const n = parseFloat(val);
    if (isNaN(n)) return;
    setSaving(key);
    await onSave(key, n);
    setSaving(null);
  };

  return (
    <div className="bg-neutral-900 border border-neutral-800 p-6 space-y-5">
      <p className="text-[10px] tracking-widests uppercase text-neutral-500">Shipping Settings</p>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-[10px] tracking-widests uppercase text-neutral-400">Flat Shipping Cost</label>
          <div className="flex gap-2">
            <input
              type="number" min="0" value={cost}
              onChange={(e) => setCost(e.target.value)}
              className="flex-1 bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm text-white focus:outline-none focus:border-neutral-500"
            />
            <span className="flex items-center text-xs text-neutral-500 px-2">LYD</span>
            <button onClick={() => save("shipping_cost_lyd", cost)} disabled={saving === "shipping_cost_lyd"}
              className="p-2 bg-neutral-800 text-neutral-400 hover:text-white hover:bg-neutral-700 transition-colors disabled:opacity-40">
              {saving === "shipping_cost_lyd" ? <Loader2 size={11} className="animate-spin" /> : <Save size={11} />}
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] tracking-widests uppercase text-neutral-400">Free Shipping Above</label>
          <div className="flex gap-2">
            <input
              type="number" min="0" value={thresh}
              onChange={(e) => setThresh(e.target.value)}
              className="flex-1 bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm text-white focus:outline-none focus:border-neutral-500"
            />
            <span className="flex items-center text-xs text-neutral-500 px-2">LYD</span>
            <button onClick={() => save("free_shipping_threshold", thresh)} disabled={saving === "free_shipping_threshold"}
              className="p-2 bg-neutral-800 text-neutral-400 hover:text-white hover:bg-neutral-700 transition-colors disabled:opacity-40">
              {saving === "free_shipping_threshold" ? <Loader2 size={11} className="animate-spin" /> : <Save size={11} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Price preview ──────────────────────────────────────────────────────────

function PricePreview() {
  const [tryPrice, setTryPrice]     = useState("");
  const [category, setCategory]     = useState("default");
  const [breakdown, setBreakdown]   = useState<PriceBreakdown | null>(null);
  const [loading, setLoading]       = useState(false);

  const calculate = async () => {
    const p = parseFloat(tryPrice);
    if (!p || p <= 0) return;
    setLoading(true);
    try {
      const res  = await adminFetch(`${API}/api/settings/preview-price`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ try_price: p, category }),
      });
      const json = await res.json();
      if (json.success) setBreakdown(json.data);
    } catch {}
    setLoading(false);
  };

  return (
    <div className="bg-neutral-900 border border-neutral-800 p-6 space-y-5">
      <div className="flex items-center gap-2">
        <Calculator size={14} className="text-neutral-500" />
        <p className="text-[10px] tracking-widests uppercase text-neutral-400">Price Calculator</p>
      </div>

      <div className="flex gap-3">
        <input
          type="number" min="0" step="1" placeholder="TRY price (e.g. 500)"
          value={tryPrice} onChange={(e) => { setTryPrice(e.target.value); setBreakdown(null); }}
          onKeyDown={(e) => e.key === "Enter" && calculate()}
          className="flex-1 bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-neutral-500"
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}
          className="bg-neutral-800 border border-neutral-700 px-3 py-2 text-xs text-neutral-300 focus:outline-none focus:border-neutral-500">
          <option value="default">Default</option>
          <option value="makeup">Makeup</option>
          <option value="skincare">Skincare</option>
          <option value="fragrance">Fragrance</option>
          <option value="haircare">Haircare</option>
        </select>
        <button
          onClick={calculate}
          disabled={loading || !tryPrice}
          className="px-4 py-2 bg-white text-black text-xs tracking-widests uppercase hover:bg-neutral-100 transition-colors disabled:opacity-40 flex items-center gap-2"
        >
          {loading ? <Loader2 size={11} className="animate-spin" /> : <Calculator size={11} />}
          Calculate
        </button>
      </div>

      {breakdown && (
        <div className="border border-neutral-800 divide-y divide-neutral-800 text-xs tracking-wide">
          {[
            { label: "TRY Price",                  value: `${breakdown.try_price} TRY` },
            { label: `× Rate (${breakdown.exchange_rate})`, value: `= ${breakdown.base_lyd} LYD` },
            { label: `+ Shipping`,                 value: `+ ${breakdown.shipping_cost} LYD` },
            { label: `Subtotal`,                   value: `= ${breakdown.with_shipping} LYD` },
            { label: `+ Margin (${Math.round(breakdown.profit_margin * 100)}%)`, value: `= ${breakdown.with_margin.toFixed(2)} LYD` },
            { label: `Rounded to nearest 5`,       value: null },
          ].map((row, i) => (
            <div key={i} className="flex justify-between px-4 py-2 text-neutral-400">
              <span>{row.label}</span>
              {row.value && <span className="text-neutral-300">{row.value}</span>}
            </div>
          ))}
          <div className="flex justify-between px-4 py-3 bg-neutral-800">
            <span className="text-[10px] tracking-widests uppercase text-neutral-400">Final Price</span>
            <span className="text-lg font-light tracking-widests text-white">{breakdown.final_price_lyd} LYD</span>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Reprice all ────────────────────────────────────────────────────────────

function RepriceAll() {
  const [state, setState]   = useState<"idle" | "running" | "done" | "error">("idle");
  const [result, setResult] = useState<{ updated: number; total: number; errors: string[] } | null>(null);

  const run = async () => {
    setState("running");
    try {
      const res  = await adminFetch(`${API}/api/settings/reprice-all`, { method: "POST" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Reprice failed");
      setResult(json.data);
      setState("done");
    } catch {
      setState("error");
    }
  };

  return (
    <div className="bg-neutral-900 border border-neutral-800 p-6 space-y-4">
      <div>
        <p className="text-[10px] tracking-widests uppercase text-neutral-500 mb-1">Bulk Reprice</p>
        <p className="text-[10px] text-neutral-600 tracking-wide leading-relaxed">
          Recalculates the LYD price for every imported product using the current exchange rate and margins.
          Only products imported via URL (with stored TRY data) are updated.
        </p>
      </div>

      {state === "done" && result && (
        <div className="border border-green-800 bg-green-900/10 px-4 py-3 space-y-1">
          <p className="text-xs text-green-400 tracking-wide">
            ✓ Repriced {result.updated} of {result.total} products
          </p>
          {result.errors.length > 0 && (
            <p className="text-[10px] text-yellow-500 tracking-wide">{result.errors.length} errors skipped</p>
          )}
        </div>
      )}

      {state === "error" && (
        <div className="border border-red-800 bg-red-900/10 px-4 py-3">
          <p className="text-xs text-red-400 tracking-wide">Reprice failed. Try again.</p>
        </div>
      )}

      <button
        onClick={run}
        disabled={state === "running"}
        className="flex items-center gap-2 bg-white text-black px-5 py-2.5 text-xs tracking-widests uppercase hover:bg-neutral-100 transition-colors disabled:opacity-40"
      >
        {state === "running" ? (
          <><Loader2 size={13} className="animate-spin" /> Repricing…</>
        ) : (
          <><TrendingUp size={13} /> Reprice All Products</>
        )}
      </button>
    </div>
  );
}

// ── Page ───────────────────────────────────────────────────────────────────

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Settings>({});
  const [loading, setLoading]   = useState(true);
  const [toast, setToast]       = useState<{ msg: string; type: "ok" | "err" } | null>(null);

  const showToast = (msg: string, type: "ok" | "err" = "ok") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchSettings = useCallback(async () => {
    try {
      const res  = await adminFetch(`${API}/api/settings`);
      const json = await res.json();
      setSettings(json.data ?? {});
    } catch {
      showToast("Failed to load settings", "err");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchSettings(); }, [fetchSettings]);

  const saveSetting = async (key: string, value: unknown) => {
    try {
      const res  = await adminFetch(`${API}/api/settings/${key}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ value }),
      });
      if (!res.ok) throw new Error();
      showToast(`${key} updated`);
      await fetchSettings();
    } catch {
      showToast(`Failed to update ${key}`, "err");
    }
  };

  const handleRateRefresh = async () => {
    try {
      const res  = await adminFetch(`${API}/api/settings/refresh-rate`, { method: "POST" });
      const json = await res.json();
      showToast(json.message ?? "Rate refreshed");
      await fetchSettings();
    } catch {
      showToast("Rate refresh failed", "err");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 size={20} className="animate-spin text-neutral-500" />
      </div>
    );
  }

  const rate        = num(settings.exchange_rate_try_lyd?.value);
  const lastFetch   = settings.exchange_rate_last_fetched?.value as string | undefined;
  const shipping    = num(settings.shipping_cost_lyd?.value);
  const freeThresh  = num(settings.free_shipping_threshold?.value);

  return (
    <>
      {toast && <Toast msg={toast.msg} type={toast.type} />}

      <div className="space-y-8 max-w-4xl">
        {/* Header */}
        <div>
          <p className="text-[10px] tracking-widests uppercase text-neutral-500">Admin</p>
          <h1 className="text-xl font-light tracking-widests uppercase">Pricing Settings</h1>
        </div>

        {/* Formula explainer */}
        <div className="bg-neutral-900 border border-neutral-800 px-6 py-4 flex items-center gap-6 overflow-x-auto">
          {[
            { label: "TRY Price",    ex: "500 TRY" },
            { op: "×" },
            { label: "Rate",         ex: `${rate.toFixed(4)}` },
            { op: "+" },
            { label: "Shipping",     ex: `${shipping} LYD` },
            { op: "×" },
            { label: "1 + Margin",   ex: "(1 + 35%)" },
            { op: "≈" },
            { label: "Final Price",  ex: "LYD", highlight: true },
          ].map((step, i) =>
            "op" in step ? (
              <span key={i} className="text-neutral-600 text-lg font-light flex-shrink-0">{step.op}</span>
            ) : (
              <div key={i} className={`flex-shrink-0 text-center ${step.highlight ? "text-white" : ""}`}>
                <p className={`text-[9px] tracking-widests uppercase mb-0.5 ${step.highlight ? "text-neutral-300" : "text-neutral-600"}`}>
                  {step.label}
                </p>
                <p className={`text-sm font-light ${step.highlight ? "text-white" : "text-neutral-400"}`}>{step.ex}</p>
              </div>
            )
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left column */}
          <div className="space-y-6">
            <ExchangeCard
              rate={rate}
              lastFetch={typeof lastFetch === "string" ? lastFetch : undefined}
              onRefresh={handleRateRefresh}
              onManualSave={(v) => saveSetting("exchange_rate_try_lyd", v)}
            />
            <ShippingCard
              shippingCost={shipping}
              freeThreshold={freeThresh}
              onSave={saveSetting}
            />
          </div>

          {/* Right column */}
          <div className="space-y-6">
            <MarginsCard settings={settings} onSave={saveSetting} />
          </div>
        </div>

        <PricePreview />
        <RepriceAll />
      </div>
    </>
  );
}
