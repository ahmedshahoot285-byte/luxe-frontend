import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import "./globals.css";
import StorefrontWrapper from "@/components/layout/StorefrontWrapper";
import { CartProvider } from "@/context/CartContext";
import { SITE_URL, SITE_NAME } from "@/lib/config";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jost = Jost({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-jost",
  display: "swap",
});

const SITE_DESC =
  "Premium beauty products from Sephora Turkey, delivered across Libya. Shop authentic skincare, makeup, fragrance and haircare — cash on delivery.";

// Ensure viewport covers the full screen on notched iPhones (home indicator safe area)
export const viewport: Viewport = {
  width:           "device-width",
  initialScale:    1,
  viewportFit:     "cover",
  themeColor:      "#0D0D0D",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  title: {
    default: `${SITE_NAME} — Premium Beauty · Delivered Across Libya`,
    template: `%s | ${SITE_NAME}`,
  },

  description: SITE_DESC,

  keywords: [
    "luxury beauty Libya", "Sephora Libya", "makeup delivery Libya",
    "skincare Libya", "fragrance Libya", "beauty products Tripoli",
    "cash on delivery beauty", "authentic cosmetics Libya",
  ],

  authors: [{ name: SITE_NAME, url: SITE_URL }],

  openGraph: {
    type:        "website",
    locale:      "en_US",
    url:          SITE_URL,
    siteName:    SITE_NAME,
    title:       `${SITE_NAME} — Premium Beauty · Delivered Across Libya`,
    description: SITE_DESC,
    images: [{
      url:    `${SITE_URL}/og-default.jpg`,
      width:  1200,
      height: 630,
      alt:    `${SITE_NAME} — Premium Beauty`,
    }],
  },

  twitter: {
    card:        "summary_large_image",
    title:       `${SITE_NAME} — Premium Beauty · Delivered Across Libya`,
    description: SITE_DESC,
    images:      [`${SITE_URL}/og-default.jpg`],
  },

  robots: {
    index:  true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },

  alternates: {
    canonical: SITE_URL,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jost.variable}`}>
      <head>
        {/* Preconnect to Sephora image CDN so the first product image loads faster */}
        <link rel="preconnect" href="https://www.sephora.com.tr" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://www.sephora.com.tr" />
        <link rel="dns-prefetch" href="https://placehold.co" />
      </head>
      <body className="bg-white text-charcoal antialiased">
        <CartProvider>
          <StorefrontWrapper>{children}</StorefrontWrapper>
        </CartProvider>
      </body>
    </html>
  );
}
