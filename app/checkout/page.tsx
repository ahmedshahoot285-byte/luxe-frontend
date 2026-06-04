"use client";

import { useState } from "react";
import { CheckCircle, ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import OrderSummary from "@/components/cart/OrderSummary";

const LIBYAN_CITIES = [
  "Tripoli","Benghazi","Misrata","Sabha","Zawiya","Zliten",
  "Ajdabiya","Derna","Al Khums","Tobruk","Sirte","Nalut",
  "Gharyan","Zintan","Ghat","Murzuq","Al Bayda","Bani Walid",
];

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

interface FormData {
  name:    string;
  phone:   string;
  city:    string;
  address: string;
  notes:   string;
}

type Step = "details" | "review" | "success";

interface PlacedOrder {
  order_number: string;
  whatsapp_url: string;
  total:        number;
}

export default function CheckoutPage() {
  const { items, subtotal, count, hydrated, clearCart } = useCart();

  const [step, setStep]           = useState<Step>("details");
  const [form, setForm]           = useState<FormData>({ name: "", phone: "", city: "", address: "", notes: "" });
  const [errors, setErrors]       = useState<Partial<FormData>>({});
  const [loading, setLoading]     = useState(false);
  const [apiError, setApiError]   = useState<string | null>(null);
  const [placed, setPlaced]       = useState<PlacedOrder | null>(null);

  const shipping = subtotal >= 300 ? 0 : 25;
  const total    = subtotal + shipping;

  // Wait for localStorage hydration before checking cart
  if (!hydrated) {
    return (
      <div className="max-w-lg mx-auto px-4 py-32 flex justify-center">
        <div className="w-5 h-5 border border-neutral-300 border-t-black rounded-full animate-spin" />
      </div>
    );
  }

  // Redirect if cart is empty
  if (count === 0 && step !== "success") {
    return (
      <div className="max-w-lg mx-auto px-4 py-32 text-center space-y-4">
        <p className="text-xs tracking-widest uppercase text-neutral-400">Your bag is empty</p>
        <Link href="/products" className="btn-primary inline-block">Browse Products</Link>
      </div>
    );
  }

  /** Mirror of the backend normalisePhone — strips formatting and validates. */
  function normalisePhone(raw: string): string | null {
    let p = raw.replace(/[\s\-().]/g, "");
    if (p.startsWith("+")) p = p.slice(1);
    if (p.startsWith("00")) p = p.slice(2);
    if (/^09\d{8}$/.test(p) || /^2189\d{8}$/.test(p)) return p;
    return null;
  }

  const validate = (): boolean => {
    const e: Partial<FormData> = {};
    if (!form.name.trim())    e.name    = "Full name is required";
    if (!form.phone.trim())   e.phone   = "Phone number is required";
    else if (!normalisePhone(form.phone))
      e.phone = "Enter a valid Libyan mobile number (e.g. 0912345678 or 2189XXXXXXXX)";
    if (!form.city)           e.city    = "Please select your city";
    if (!form.address.trim()) e.address = "Address is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) setStep("review");
  };

  const handlePlaceOrder = async () => {
    setLoading(true);
    setApiError(null);

    try {
      const payload = {
        customer_name:    form.name,
        customer_phone:   form.phone,
        customer_city:    form.city,
        customer_address: form.address,
        customer_notes:   form.notes || undefined,
        items: items.map((item) => ({
          product_id:    item.product_id,  // item.id is composite "pid__variant" — use real UUID
          product_name:  item.name,
          variant_label: item.variant ?? undefined,
          unit_price_lyd: item.price_lyd,
          quantity:       item.quantity,
        })),
      };

      const res = await fetch(`${API}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();

      if (!res.ok) {
        // 429 rate-limit gets a friendlier prefix
        const msg = json.error ?? json.message ?? "Failed to place order";
        throw new Error(
          res.status === 429 ? `⚠️ ${msg}` : msg
        );
      }

      // Open WhatsApp in new tab so admin gets notified
      if (json.whatsapp_url) {
        window.open(json.whatsapp_url, "_blank", "noopener,noreferrer");
      }

      setPlaced({
        order_number: json.data.order_number,
        whatsapp_url: json.whatsapp_url,
        total,
      });

      clearCart();
      setStep("success");
    } catch (err) {
      setApiError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  /* ── Success ──────────────────────────────────────────────────── */
  if (step === "success") {
    return (
      <div className="max-w-lg mx-auto px-4 py-32 text-center space-y-6">
        <CheckCircle size={44} strokeWidth={1} className="mx-auto text-black" />
        <div>
          <h2 className="text-xl font-light tracking-widest uppercase mb-2">Order Placed</h2>
          <p className="text-xs text-neutral-500 tracking-wide leading-relaxed">
            Thank you, <span className="font-medium text-neutral-800">{form.name}</span>.
            Our team will contact you on <span className="font-medium text-neutral-800">{form.phone}</span> to confirm.
          </p>
        </div>

        {placed && (
          <div className="bg-neutral-50 p-5 text-left space-y-2 text-xs tracking-wide text-neutral-600">
            {[
              { label: "Order №",  value: placed.order_number },
              { label: "City",     value: form.city },
              { label: "Address",  value: form.address },
              { label: "Total",    value: `${placed.total.toFixed(0)} LYD (Cash on Delivery)` },
            ].map((r) => (
              <div key={r.label} className="flex gap-4">
                <span className="text-[10px] tracking-widest uppercase text-neutral-400 w-20 flex-shrink-0">{r.label}</span>
                <span>{r.value}</span>
              </div>
            ))}
          </div>
        )}

        <div className="space-y-3">
          {placed && (
            <Link
              href={`/orders/${placed.order_number}`}
              className="btn-outline inline-block w-full"
            >
              Track Your Order
            </Link>
          )}
          <Link href="/products" className="btn-primary inline-block w-full">Continue Shopping</Link>
        </div>
      </div>
    );
  }

  /* ── Review ───────────────────────────────────────────────────── */
  if (step === "review") {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <button onClick={() => setStep("details")}
          className="flex items-center gap-2 text-xs tracking-widest uppercase text-neutral-400 hover:text-black transition-colors mb-8">
          <ArrowLeft size={13} /> Edit Details
        </button>
        <h1 className="text-xl font-light tracking-widest uppercase mb-10">Review Order</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-8">
            {/* Delivery */}
            <div className="border border-neutral-100 p-6">
              <p className="text-[10px] tracking-widest uppercase text-neutral-400 mb-5">Delivery Details</p>
              <div className="space-y-3">
                {[
                  { label: "Name",    value: form.name },
                  { label: "Phone",   value: form.phone },
                  { label: "City",    value: form.city },
                  { label: "Address", value: form.address },
                  ...(form.notes ? [{ label: "Notes", value: form.notes }] : []),
                ].map((r) => (
                  <div key={r.label} className="flex gap-4 text-xs">
                    <span className="text-[10px] tracking-widest uppercase text-neutral-400 w-20 flex-shrink-0">{r.label}</span>
                    <span className="text-neutral-700 tracking-wide">{r.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Items */}
            <div className="border border-neutral-100 p-6">
              <p className="text-[10px] tracking-widest uppercase text-neutral-400 mb-5">
                Items ({count})
              </p>
              <div className="divide-y divide-neutral-50">
                {items.map((item) => (
                  <div key={item.id} className="flex justify-between py-3">
                    <div>
                      <p className="text-xs font-medium tracking-wide">{item.name}</p>
                      <p className="text-[10px] text-neutral-400 tracking-wide mt-0.5">
                        {[item.variant, `× ${item.quantity}`].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                    <p className="text-xs tracking-widest text-neutral-700 ml-4">
                      {(item.price_lyd * item.quantity).toFixed(0)} LYD
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Payment */}
            <div className="bg-neutral-50 px-5 py-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] tracking-widest uppercase text-neutral-400">Payment</p>
                <p className="text-xs text-neutral-700 tracking-wide mt-0.5">Cash on Delivery</p>
              </div>
              <p className="text-sm font-light tracking-widest">{total.toFixed(0)} LYD</p>
            </div>

            {/* API error */}
            {apiError && (
              <div className="border border-red-200 bg-red-50 px-4 py-3">
                <p className="text-xs text-red-600 tracking-wide">{apiError}</p>
              </div>
            )}

            <button
              onClick={handlePlaceOrder}
              disabled={loading}
              className="w-full bg-black text-white py-4 text-xs tracking-widest uppercase hover:bg-neutral-800 active:scale-[0.99] transition-all disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Placing Order…
                </>
              ) : (
                "Place Order"
              )}
            </button>
          </div>

          <div className="lg:col-span-1">
            <OrderSummary showCheckoutButton={false} />
          </div>
        </div>
      </div>
    );
  }

  /* ── Details form ─────────────────────────────────────────────── */
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-xl font-light tracking-widest uppercase mb-10">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-16">
        {/* Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-7" noValidate>
          <p className="text-[10px] tracking-widest uppercase text-neutral-400">
            Delivery Information
          </p>

          {/* Name */}
          <Field label="Full Name" error={errors.name}>
            <input type="text" placeholder="Ahmed Al-Shahot"
              value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputClass(!!errors.name)} />
          </Field>

          {/* Phone */}
          <Field label="Phone Number" error={errors.phone}>
            <input type="tel" placeholder="09X XXX XXXX"
              value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className={inputClass(!!errors.phone)} />
          </Field>

          {/* City */}
          <Field label="City" error={errors.city}>
            <select value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}
              className={inputClass(!!errors.city)}>
              <option value="">Select your city</option>
              {LIBYAN_CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>

          {/* Address */}
          <Field label="Street Address" error={errors.address}>
            <input type="text" placeholder="Building, Street, Neighbourhood"
              value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })}
              className={inputClass(!!errors.address)} />
          </Field>

          {/* Notes */}
          <Field label="Order Notes (optional)">
            <textarea rows={3} placeholder="Any specific instructions for delivery…"
              value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className={`${inputClass(false)} resize-none`} />
          </Field>

          {/* Payment note */}
          <div className="bg-neutral-50 px-5 py-4">
            <p className="text-[10px] tracking-widest uppercase text-neutral-400 mb-1">Payment Method</p>
            <p className="text-xs text-neutral-700 tracking-wide">Cash on Delivery</p>
          </div>

          <button type="submit"
            className="w-full bg-black text-white py-4 text-xs tracking-widest uppercase hover:bg-neutral-800 active:scale-[0.99] transition-all">
            Review Order
          </button>
        </form>

        {/* Summary */}
        <div className="lg:col-span-1">
          <OrderSummary showCheckoutButton={false} />
        </div>
      </div>
    </div>
  );
}

// ── Helpers ────────────────────────────────────────────────────────────────

function Field({
  label, error, children,
}: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-[10px] tracking-widest uppercase text-neutral-400 mb-1.5">
        {label}
      </label>
      {children}
      {error && <p className="text-[10px] text-red-500 tracking-wide mt-1">{error}</p>}
    </div>
  );
}

function inputClass(hasError: boolean) {
  return `w-full border-b py-2.5 text-sm tracking-wide focus:outline-none transition-colors placeholder:text-neutral-300 bg-transparent ${
    hasError ? "border-red-400 focus:border-red-500" : "border-neutral-200 focus:border-black"
  }`;
}
