import "@tarhino/ui/globals.css";
import "./app-frame.css";
import "./print.css";

import { cn } from "@tarhino/ui/lib/utils";
import { Toaster } from "@tarhino/ui/primitives/sonner";
import { THEME_BOOTSTRAP_SCRIPT, ThemeProvider } from "@tarhino/ui/theme";
import type { Metadata, Viewport } from "next";
import type * as React from "react";

import { iranYekanX } from "./fonts";

export const metadata: Metadata = {
  title: {
    default: "طرحینو",
    template: "%s | طرحینو",
  },
  description: "هاب پروژه‌های طرحینو؛ کلاس معلم، برنامه‌ریز، کتابخانه و شهر دانایی",
  applicationName: "Tarhino",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Tarhino",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icons/favicon-32.png", type: "image/png", sizes: "32x32" },
      { url: "/icons/favicon-16.png", type: "image/png", sizes: "16x16" },
    ],
    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  // Apps are always dark; matches --background oklch(0.225 0.012 285).
  themeColor: "#1b1b21",
};

// Register the service worker only in production and clean up any stale dev registration/caches.
const SERVICE_WORKER_SCRIPT =
  process.env.NODE_ENV === "production"
    ? `if ("serviceWorker" in navigator) { window.addEventListener("load", function () { navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(function () {}); }); }`
    : `if ("serviceWorker" in navigator) { navigator.serviceWorker.getRegistrations().then(function (regs) { regs.forEach(function (reg) { reg.unregister(); }); }); if (window.caches) { caches.keys().then(function (keys) { keys.forEach(function (key) { caches.delete(key); }); }); } }`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fa"
      dir="rtl"
      suppressHydrationWarning
      className={cn("antialiased", iranYekanX.variable, "font-sans")}
    >
      <body>
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP_SCRIPT }}
        />
        <ThemeProvider>
          <div className="app-chassis">
            <div id="tarhino-root" data-app-frame className="app-frame">
              <div data-app-screen className="app-screen">
                {children}
              </div>
              <Toaster position="top-center" richColors closeButton />
            </div>
          </div>
        </ThemeProvider>
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: SERVICE_WORKER_SCRIPT }}
        />
      </body>
    </html>
  );
}
