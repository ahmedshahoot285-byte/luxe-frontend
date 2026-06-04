import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans:    ["var(--font-jost)",      "system-ui", "sans-serif"],
        serif:   ["var(--font-cormorant)", "Georgia",   "serif"],
        display: ["var(--font-cormorant)", "Georgia",   "serif"],
      },
      colors: {
        ivory:    "#FAFAF8",
        charcoal: "#0D0D0D",
        gold:     "#C9A96E",
      },
      letterSpacing: {
        widest: "0.2em",
        ultra:  "0.35em",
        mega:   "0.5em",
      },
      transitionDuration: {
        "400": "400ms",
        "600": "600ms",
        "800": "800ms",
      },
      transitionTimingFunction: {
        luxury: "cubic-bezier(0.25, 0.1, 0.25, 1)",
        reveal: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      keyframes: {
        fadeUp: {
          "0%":   { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%":   { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideRight: {
          "0%":   { opacity: "0", transform: "translateX(-16px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        shimmer: {
          "0%":   { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        scaleIn: {
          "0%":   { opacity: "0", transform: "scale(0.96)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
      },
      animation: {
        "fade-up":      "fadeUp 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        "fade-up-slow": "fadeUp 1s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        "fade-in":      "fadeIn 0.5s ease forwards",
        "slide-right":  "slideRight 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        "scale-in":     "scaleIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        "shimmer":      "shimmer 2.5s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
