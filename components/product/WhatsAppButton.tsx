"use client";

import { MessageCircle } from "lucide-react";

interface WhatsAppButtonProps {
  productName: string;
  variantLabel?: string;
  price:       number;
  productUrl?: string;
}

const ADMIN_WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "218910000000";

export default function WhatsAppButton({
  productName,
  variantLabel,
  price,
  productUrl,
}: WhatsAppButtonProps) {
  const buildMessage = () => {
    const parts: string[] = [
      "مرحباً، أريد طلب هذا المنتج 🛍️",
      "",
      `*المنتج:* ${productName}`,
      variantLabel ? `*الحجم/النوع:* ${variantLabel}` : "",
      `*السعر:* ${price.toFixed(0)} د.ل`,
      productUrl ? `*الرابط:* ${productUrl}` : "",
      "",
      "يرجى التواصل معي لتأكيد الطلب.",
    ].filter(Boolean);

    return encodeURIComponent(parts.join("\n"));
  };

  const handleClick = () => {
    const msg = buildMessage();
    const url = `https://wa.me/${ADMIN_WHATSAPP}?text=${msg}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <button
      onClick={handleClick}
      className="
        w-full flex items-center justify-center gap-3
        bg-[#25D366] hover:bg-[#20bd5a] active:scale-[0.98]
        text-white text-xs tracking-widest uppercase font-medium
        py-4 transition-all duration-300
      "
    >
      <MessageCircle size={16} />
      Order via WhatsApp
    </button>
  );
}
