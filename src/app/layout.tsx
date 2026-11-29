import type { Metadata } from "next";
import { DesktopSidebar, MobileHeader } from "@/components/AppShellNav";
import { PrivateAnalytics } from "@/components/PrivateAnalytics";
import { PrivateSpeedInsights } from "@/components/PrivateSpeedInsights";
import { geistMono, geistPixelGrid, geistPixelSquare } from "./fonts";

import "./globals.css";

export const metadata: Metadata = {
  title: "ChainSentinel Lab",
  description:
    "Personal, read-only Ethereum investigation workspace. MVP.",
  metadataBase: undefined,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geistMono.variable} ${geistPixelSquare.variable} ${geistPixelGrid.variable}`}
    >
      <body className="bg-canvas text-text-primary">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <div className="min-h-dvh flex flex-col md:flex-row">
          <DesktopSidebar />

          <div className="flex-1 flex flex-col min-w-0">
            <MobileHeader />
            <div className="hidden md:flex items-center justify-between border-b border-border bg-surface/70 px-8 py-2.5 text-[11px] uppercase tracking-[0.1em] text-text-secondary">
              <span>Digital Forensics Bench // Read-only Ethereum Investigation</span>
              <span>No wallet · No cloud sync · Provider-attributed</span>
            </div>
            <main
              id="main"
              className="flex-1 px-4 sm:px-6 md:px-8 py-6 md:py-9 max-w-6xl w-full mx-auto"
            >
              {children}
            </main>
          </div>
        </div>
        <PrivateAnalytics />
        <PrivateSpeedInsights />
      </body>
    </html>
  );
}
