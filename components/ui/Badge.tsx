import { clsx } from "clsx";

type BadgeVariant = "default" | "outline" | "sale" | "new";

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

export default function Badge({ children, variant = "default", className }: BadgeProps) {
  return (
    <span
      className={clsx(
        "inline-block text-[9px] tracking-widest uppercase px-2 py-0.5 font-medium",
        {
          "bg-black text-white": variant === "default",
          "border border-black text-black bg-white": variant === "outline",
          "bg-neutral-900 text-white": variant === "sale",
          "bg-white border border-neutral-200 text-neutral-600": variant === "new",
        },
        className
      )}
    >
      {children}
    </span>
  );
}
