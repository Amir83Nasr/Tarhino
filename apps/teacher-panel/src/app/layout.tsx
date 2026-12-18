import "@tarhino/ui/globals.css";

import { cn } from "@tarhino/ui/lib/utils";
import { Toaster } from "@tarhino/ui/primitives/sonner";
import { THEME_BOOTSTRAP_SCRIPT, ThemeProvider } from "@tarhino/ui/theme";
import type { Metadata, Viewport } from "next";
import type * as React from "react";

import { iranYekanX } from "./fonts";

export const metadata: Metadata = {
  title: "پنل معلم | طرحینو",
  description: "پنل معلم طرحینو؛ سامانهٔ مدیریت کلاس و دانش‌آموزان",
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
          <Toaster position="bottom-right" richColors closeButton />
        </ThemeProvider>
      </body>
    </html>
  );
}
