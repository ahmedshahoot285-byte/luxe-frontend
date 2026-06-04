"use client";

import { X } from "lucide-react";

interface ActiveFiltersProps {
  search:     string;
  category:   string;
  sort:       string;
  minPrice:   string;
  maxPrice:   string;
  stock:      string;
  onClear: (key: "search" | "category" | "sort" | "price" | "stock" | "all") => void;
}

const SORT_LABELS: Record<string, string> = {
  newest:     "Newest",
  price_asc:  "Price ↑",
  price_desc: "Price ↓",
  name_asc:   "A–Z",
};

const STOCK_LABELS: Record<string, string> = {
  in_stock:  "In Stock",
  low_stock: "Low Stock",
};

export default function ActiveFilters({
  search,
  category,
  sort,
  minPrice,
  maxPrice,
  stock,
  onClear,
}: ActiveFiltersProps) {
  const hasPrice = minPrice !== "" || maxPrice !== "";

  const chips: { label: string; key: "search" | "category" | "sort" | "price" | "stock" }[] = [];

  if (search)                         chips.push({ label: `"${search}"`,                                         key: "search"   });
  if (category)                       chips.push({ label: category.charAt(0).toUpperCase() + category.slice(1), key: "category" });
  if (sort && sort !== "newest")      chips.push({ label: SORT_LABELS[sort] ?? sort,                             key: "sort"     });
  if (hasPrice) {
    const from = minPrice ? `${minPrice}` : "0";
    const to   = maxPrice ? `${maxPrice}` : "∞";
    chips.push({ label: `${from}–${to} LYD`, key: "price" });
  }
  if (stock)                          chips.push({ label: STOCK_LABELS[stock] ?? stock,                          key: "stock"    });

  if (chips.length === 0) return null;

  return (
    <div className="flex items-center gap-2 flex-wrap mb-6">
      <span className="text-[10px] tracking-widest uppercase text-neutral-400">Active:</span>
      {chips.map((chip) => (
        <button
          key={chip.key}
          onClick={() => onClear(chip.key)}
          className="flex items-center gap-1.5 px-2.5 py-1 bg-black text-white text-[10px] tracking-widest uppercase hover:bg-neutral-800 transition-colors"
        >
          {chip.label}
          <X size={10} />
        </button>
      ))}
      {chips.length > 1 && (
        <button
          onClick={() => onClear("all")}
          className="text-[10px] tracking-widest uppercase text-neutral-400 hover:text-black underline underline-offset-2 transition-colors"
        >
          Clear all
        </button>
      )}
    </div>
  );
}
