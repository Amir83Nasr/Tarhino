import "@tarhino/ui/globals.css";
import "./print.css";

import { cn } from "@tarhino/ui/lib/utils";
import { Toaster } from "@tarhino/ui/primitives/sonner";
import { THEME_BOOTSTRAP_SCRIPT, ThemeProvider } from "@tarhino/ui/theme";
import type { Metadata, Viewport } from "next";
import type * as React from "react";

import { PwaRegister } from "../features/mom-teacher/pwa-register";
import { iranYekanX } from "./fonts";

export const metadata: Metadata = {
  title: "مامان‌معلم | طرحینو",
  description:
    "دفتر معلم، برنامه‌ریز و طرح‌درس پایهٔ سوم برای مامان‌معلم؛ آفلاین، محلی و بدون نیاز به ثبت‌نام",
  applicationName: "Tarhino",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Tarhino",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: [
      { url: "/icons/favicon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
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
          <div id="tarhino-root" className="relative min-h-dvh">
            {children}
          </div>
          <Toaster position="top-center" richColors closeButton />
        </ThemeProvider>
        <PwaRegister />
      </body>
    </html>
  );
}
