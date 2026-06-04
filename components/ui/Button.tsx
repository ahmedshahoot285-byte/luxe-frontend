import { clsx } from "clsx";
import { ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
}

export default function Button({
  children,
  variant = "primary",
  size = "md",
  fullWidth = false,
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      className={clsx(
        "uppercase tracking-widest text-xs font-medium transition-all duration-300 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed",
        {
          "bg-black text-white hover:bg-neutral-800": variant === "primary",
          "border border-black text-black hover:bg-black hover:text-white": variant === "outline",
          "text-black hover:underline underline-offset-4": variant === "ghost",
          "px-4 py-2": size === "sm",
          "px-8 py-3": size === "md",
          "px-10 py-4": size === "lg",
          "w-full": fullWidth,
        },
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
