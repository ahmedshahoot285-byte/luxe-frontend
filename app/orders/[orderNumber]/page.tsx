import { notFound } from "next/navigation";
import Link from "next/link";
import { Package, CheckCircle2, Truck, ShoppingBag, Clock, XCircle } from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

// ── Status config ──────────────────────────────────────────────────────────

type OrderStatus = "placed" | "pending" | "confirmed" | "purchased" | "shipped" | "delivered" | "cancelled";

const STATUS_STEPS: { key: OrderStatus; label: string; icon: React.ElementType }[] = [
  { key: "placed",    label: "Order Placed",  icon: ShoppingBag   },
  { key: "confirmed", label: "Confirmed",      icon: CheckCircle2  },
  { key: "purchased", label: "Purchased",      icon: Package       },
  { key: "shipped",   label: "Shipped",        icon: Truck         },
  { key: "delivered", label: "Delivered",      icon: CheckCircle2  },
];

const STATUS_ORDER: OrderStatus[] = ["placed", "pending", "confirmed", "purchased", "shipped", "delivered"];

function getStepIndex(status: OrderStatus): number {
  return STATUS_ORDER.indexOf(status);
}

// ── Data fetch ─────────────────────────────────────────────────────────────

interface OrderItem {
  product_name:   string;
  variant_label?: string;
  quantity:       number;
  line_total_lyd: number;
}

interface TrackData {
  order_number:      string;
  status:            OrderStatus;
  status_updated_at: string;
  customer_name:     string;
  customer_city:     string;
  total_lyd:         number;
  created_at:        string;
  items?: OrderItem[];
}

async function getOrder(orderNumber: string): Promise<TrackData | null> {
  try {
    const res = await fetch(`${API}/api/orders/track/${orderNumber}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.data as TrackData;
  } catch {
    return null;
  }
}

// ── Page ───────────────────────────────────────────────────────────────────

export default async function OrderTrackingPage({
  params,
}: {
  params: { orderNumber: string };
}) {
  const order = await getOrder(params.orderNumber);
  if (!order) notFound();

  const isCancelled = order.status === "cancelled";
  const currentStep = getStepIndex(order.status);

  return (
    <div className="max-w-2xl mx-auto px-4 py-16 space-y-10">
      {/* Header */}
      <div>
        <p className="text-[10px] tracking-widest uppercase text-neutral-400 mb-1">Order Tracking</p>
        <h1 className="text-xl font-light tracking-widest uppercase">{order.order_number}</h1>
      </div>

      {/* Status timeline */}
      {isCancelled ? (
        <div className="border border-red-100 bg-red-50 p-6 flex items-start gap-4">
          <XCircle size={20} className="text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-red-700 tracking-wide">Order Cancelled</p>
            <p className="text-xs text-red-500 tracking-wide mt-1">
              This order has been cancelled. If you have questions, contact us via WhatsApp.
            </p>
          </div>
        </div>
      ) : (
        <div className="relative">
          {/* Progress line */}
          <div className="absolute top-4 left-4 right-4 h-px bg-neutral-100" />
          <div
            className="absolute top-4 left-4 h-px bg-black transition-all duration-700"
            style={{
              width: `${Math.max(0, (currentStep / (STATUS_STEPS.length - 1)) * 100)}%`,
            }}
          />

          <div className="relative flex justify-between">
            {STATUS_STEPS.map((step, idx) => {
              const done    = currentStep >= idx;
              const current = currentStep === idx;
              const Icon    = step.icon;
              return (
                <div key={step.key} className="flex flex-col items-center gap-2" style={{ width: "20%" }}>
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center border transition-colors duration-500 ${
                      done
                        ? "bg-black border-black text-white"
                        : "bg-white border-neutral-200 text-neutral-300"
                    } ${current ? "ring-2 ring-offset-2 ring-black" : ""}`}
                  >
                    <Icon size={14} />
                  </div>
                  <p
                    className={`text-[9px] tracking-widest uppercase text-center leading-tight ${
                      done ? "text-neutral-800" : "text-neutral-300"
                    }`}
                  >
                    {step.label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Order info */}
      <div className="border border-neutral-100 p-6 space-y-4">
        <p className="text-[10px] tracking-widest uppercase text-neutral-400">Order Details</p>
        <div className="space-y-2">
          {[
            { label: "Customer",     value: order.customer_name },
            { label: "City",         value: order.customer_city },
            { label: "Order Date",   value: new Date(order.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) },
            { label: "Last Update",  value: new Date(order.status_updated_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) },
            { label: "Total",        value: `${Number(order.total_lyd).toFixed(0)} LYD` },
          ].map((r) => (
            <div key={r.label} className="flex gap-4 text-xs">
              <span className="text-[10px] tracking-widest uppercase text-neutral-400 w-24 flex-shrink-0">{r.label}</span>
              <span className="text-neutral-700 tracking-wide">{r.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Items */}
      {order.items && order.items.length > 0 && (
        <div className="border border-neutral-100 p-6">
          <p className="text-[10px] tracking-widest uppercase text-neutral-400 mb-4">Items</p>
          <div className="divide-y divide-neutral-50">
            {order.items.map((item, idx) => (
              <div key={idx} className="flex justify-between py-3">
                <div>
                  <p className="text-xs font-medium tracking-wide">{item.product_name}</p>
                  {item.variant_label && (
                    <p className="text-[10px] text-neutral-400 tracking-wide mt-0.5">{item.variant_label} · ×{item.quantity}</p>
                  )}
                  {!item.variant_label && (
                    <p className="text-[10px] text-neutral-400 tracking-wide mt-0.5">×{item.quantity}</p>
                  )}
                </div>
                <p className="text-xs tracking-widest text-neutral-700 ml-4">
                  {Number(item.line_total_lyd).toFixed(0)} LYD
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Status message */}
      <div className="bg-neutral-50 px-5 py-4 flex items-start gap-3">
        <Clock size={14} className="text-neutral-400 mt-0.5 flex-shrink-0" />
        <p className="text-xs text-neutral-500 tracking-wide leading-relaxed">
          {order.status === "placed"    && "Your order has been received. We'll confirm it shortly."}
          {order.status === "pending"   && "Your order is being reviewed by our team."}
          {order.status === "confirmed" && "Your order is confirmed! We're sourcing your products."}
          {order.status === "purchased" && "Products have been purchased and are being prepared for shipping."}
          {order.status === "shipped"   && "Your order is on its way! Delivery typically takes 3–7 days."}
          {order.status === "delivered" && "Your order has been delivered. Enjoy your products!"}
        </p>
      </div>

      <div className="flex gap-4 flex-wrap">
        <Link href="/products" className="btn-outline text-xs">Continue Shopping</Link>
      </div>
    </div>
  );
}
