"use client";

import { useState, useEffect, useRef } from "react";
import { X, MessageCircle } from "lucide-react";
import { useCart } from "@/context/CartContext";

// ── Types ──────────────────────────────────────────────────────────────────

interface FormData {
  name:    string;
  phone:   string;
  city:    string;
  address: string;
  notes:   string;
}

interface WhatsAppOrderModalProps {
  open:    boolean;
  onClose: () => void;
}

const LIBYAN_CITIES = [
  "Tripoli","Benghazi","Misrata","Sabha","Zawiya","Zliten",
  "Ajdabiya","Derna","Al Khums","Tobruk","Sirte","Nalut",
  "Gharyan","Zintan","Ghat","Murzuq","Al Bayda","Bani Walid",
];

const API             = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
const FALLBACK_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "218910000000";

const SEP = "━━━━━━━━━━━━━━━━━━━━";

// ── Message builder ────────────────────────────────────────────────────────

function buildWhatsAppMessage(
  form:     FormData,
  items:    { name: string; variant?: string; quantity: number; price_lyd: number }[],
  subtotal: number,
  shipping: number,
  waNumber: string,
): string {
  const count = items.reduce((s, i) => s + i.quantity, 0);

  const itemLines = items.map((item) => {
    const variant  = item.variant ? `  _(${item.variant})_` : "";
    const lineTotal = (item.price_lyd * item.quantity).toFixed(0);
    return (
      `• *${item.name}*${variant}\n` +
      `  ${item.quantity} × ${item.price_lyd.toFixed(0)} LYD = *${lineTotal} LYD*`
    );
  }).join("\n\n");

  const total         = subtotal + shipping;
  const shippingLine  = shipping === 0 ? "مجاني 🎁" : `${shipping} LYD`;

  const parts = [
    "🛍️ *طلب جديد — LUXE*",
    SEP,
    "",
    SEP,
    "👤 *بيانات التوصيل*",
    "",
    `*الاسم:*  ${form.name}`,
    `*الهاتف:*  ${form.phone}`,
    `*المدينة:*  ${form.city}`,
    `*العنوان:*  ${form.address}`,
    ...(form.notes ? [`*ملاحظات:*  ${form.notes}`] : []),
    "",
    SEP,
    `🛒 *المنتجات المطلوبة (${count} ${count === 1 ? "قطعة" : "قطع"})*`,
    "",
    itemLines,
    "",
    SEP,
    "💰 *ملخص الطلب*",
    "",
    `المجموع الجزئي:  ${subtotal.toFixed(0)} LYD`,
    `الشحن:  ${shippingLine}`,
    "──────────────────",
    `*إجمالي الدفع:  ${total.toFixed(0)} LYD*`,
    "",
    "💵 _الدفع عند الاستلام (COD)_",
  ];

  return `https://wa.me/${waNumber}?text=${encodeURIComponent(parts.join("\n"))}`;
}

// ── Modal ──────────────────────────────────────────────────────────────────

export default function WhatsAppOrderModal({ open, onClose }: WhatsAppOrderModalProps) {
  const { items, subtotal } = useCart();
  const shipping = subtotal >= 300 ? 0 : 25;
  const total    = subtotal + shipping;

  const [form, setForm]       = useState<FormData>({ name: "", phone: "", city: "", address: "", notes: "" });
  const [errors, setErrors]   = useState<Partial<FormData>>({});
  const [sent, setSent]       = useState(false);
  const [waNumber, setWaNumber] = useState(FALLBACK_NUMBER);
  const firstRef              = useRef<HTMLInputElement>(null);

  // Fetch admin WA number once
  useEffect(() => {
    fetch(`${API}/api/settings`)
      .then((r) => r.json())
      .then((j) => {
        const num = j.data?.whatsapp_admin_number;
        if (typeof num === "string" && num.length > 5) setWaNumber(num.replace(/\D/g, ""));
      })
      .catch(() => {/* use fallback */});
  }, []);

  // Focus first field when modal opens
  useEffect(() => {
    if (open) {
      setSent(false);
      setTimeout(() => firstRef.current?.focus(), 100);
    }
  }, [open]);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    if (open) document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open, onClose]);

  // Body scroll lock
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const validate = (): boolean => {
    const e: Partial<FormData> = {};
    if (!form.name.trim())    e.name    = "Full name is required";
    if (!form.phone.trim())   e.phone   = "Phone number is required";
    else if (!/^09\d{8}$|^2189\d{8}$/.test(form.phone.replace(/\s/g, "")))
      e.phone = "Enter a valid Libyan number (09X or 2189X)";
    if (!form.city)           e.city    = "Please select your city";
    if (!form.address.trim()) e.address = "Address is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSend = () => {
    if (!validate()) return;
    const url = buildWhatsAppMessage(form, items, subtotal, shipping, waNumber);
    window.open(url, "_blank", "noopener,noreferrer");
    setSent(true);
  };

  const set = (key: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
  };

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
        <div
          className="relative w-full sm:max-w-md bg-white sm:rounded-none shadow-2xl flex flex-col max-h-[92vh]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-neutral-100 flex-shrink-0">
            <div className="flex items-center gap-2.5">
              <MessageCircle size={16} className="text-[#25D366]" />
              <span className="text-xs font-medium tracking-widest uppercase">Order via WhatsApp</span>
            </div>
            <button onClick={onClose} className="p-1 text-neutral-400 hover:text-black transition-colors">
              <X size={18} />
            </button>
          </div>

          {/* Success state */}
          {sent ? (
            <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-[#25D366]/10 flex items-center justify-center">
                <MessageCircle size={28} className="text-[#25D366]" />
              </div>
              <div>
                <h3 className="text-sm font-medium tracking-widest uppercase mb-1">WhatsApp Opened</h3>
                <p className="text-xs text-neutral-500 tracking-wide leading-relaxed">
                  Your order details have been pre-filled. Just tap Send in WhatsApp and our team will confirm shortly.
                </p>
              </div>
              <button
                onClick={onClose}
                className="mt-4 px-6 py-2.5 bg-black text-white text-xs tracking-widest uppercase hover:bg-neutral-800 transition-colors"
              >
                Done
              </button>
            </div>
          ) : (
            <>
              {/* Order preview */}
              <div className="px-6 py-4 bg-neutral-50 border-b border-neutral-100 flex-shrink-0">
                <p className="text-[10px] tracking-widest uppercase text-neutral-400 mb-3">Your Order</p>
                <div className="space-y-1.5 max-h-28 overflow-y-auto scrollbar-hide">
                  {items.map((item) => (
                    <div key={item.id} className="flex justify-between text-xs text-neutral-600 tracking-wide">
                      <span className="truncate mr-3">
                        {item.name}
                        {item.variant && <span className="text-neutral-400"> ({item.variant})</span>}
                        {item.quantity > 1 && <span className="text-neutral-400"> ×{item.quantity}</span>}
                      </span>
                      <span className="flex-shrink-0 font-medium">
                        {(item.price_lyd * item.quantity).toFixed(0)} LYD
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 pt-3 border-t border-neutral-200 flex justify-between items-baseline">
                  <span className="text-[10px] tracking-widest uppercase text-neutral-400">Total</span>
                  <div className="text-right">
                    <span className="text-sm font-light tracking-widest">{total.toFixed(0)} LYD</span>
                    {shipping === 0 && (
                      <span className="ml-2 text-[10px] text-emerald-600 tracking-wide">Free delivery</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Form */}
              <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
                <p className="text-[10px] tracking-widest uppercase text-neutral-400">Delivery Information</p>

                {/* Name */}
                <Field label="Full Name" error={errors.name}>
                  <input
                    ref={firstRef}
                    type="text"
                    placeholder="Ahmed Al-Shahot"
                    value={form.name}
                    onChange={set("name")}
                    className={input(!!errors.name)}
                  />
                </Field>

                {/* Phone */}
                <Field label="Phone Number" error={errors.phone}>
                  <input
                    type="tel"
                    placeholder="09X XXX XXXX"
                    value={form.phone}
                    onChange={set("phone")}
                    className={input(!!errors.phone)}
                  />
                </Field>

                {/* City */}
                <Field label="City" error={errors.city}>
                  <select value={form.city} onChange={set("city")} className={input(!!errors.city)}>
                    <option value="">Select city</option>
                    {LIBYAN_CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </Field>

                {/* Address */}
                <Field label="Address" error={errors.address}>
                  <input
                    type="text"
                    placeholder="Street, building, neighbourhood"
                    value={form.address}
                    onChange={set("address")}
                    className={input(!!errors.address)}
                  />
                </Field>

                {/* Notes */}
                <Field label="Notes (optional)">
                  <textarea
                    rows={2}
                    placeholder="Any delivery instructions…"
                    value={form.notes}
                    onChange={set("notes")}
                    className={`${input(false)} resize-none`}
                  />
                </Field>
              </div>

              {/* Footer CTA */}
              <div className="px-6 py-5 border-t border-neutral-100 flex-shrink-0 space-y-2.5">
                <button
                  onClick={handleSend}
                  className="w-full flex items-center justify-center gap-2 bg-[#25D366] text-white py-4 text-xs tracking-widest uppercase hover:bg-[#20bd5a] active:scale-[0.99] transition-all font-medium"
                >
                  <WhatsAppIcon />
                  Send Order via WhatsApp
                </button>
                <p className="text-[10px] text-center text-neutral-400 tracking-wide">
                  Opens WhatsApp with your order pre-filled · Cash on delivery
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}

// ── Helpers ────────────────────────────────────────────────────────────────

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-[10px] tracking-widest uppercase text-neutral-400 mb-1.5">{label}</label>
      {children}
      {error && <p className="text-[10px] text-red-500 tracking-wide mt-1">{error}</p>}
    </div>
  );
}

function input(hasError: boolean) {
  return `w-full border-b py-2 text-sm tracking-wide focus:outline-none transition-colors placeholder:text-neutral-300 bg-transparent ${
    hasError ? "border-red-400 focus:border-red-500" : "border-neutral-200 focus:border-black"
  }`;
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
      <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.126 1.532 5.859L.057 23.704a.75.75 0 00.918.918l5.84-1.476A11.945 11.945 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.907 0-3.699-.5-5.254-1.375l-.372-.215-3.878.98.998-3.882-.228-.382A9.944 9.944 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/>
    </svg>
  );
}
