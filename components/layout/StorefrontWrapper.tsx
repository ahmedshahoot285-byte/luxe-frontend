"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";

/**
 * Renders the storefront shell (Navbar + Footer) only on non-admin routes.
 * Admin pages use their own full-screen layout (AdminShell) and don't need
 * the storefront chrome.
 */
export default function StorefrontWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const path = usePathname();
  const isAdmin = path.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
