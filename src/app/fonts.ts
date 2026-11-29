import localFont from "next/font/local";

export const geistMono = localFont({
  src: "./fonts/GeistMono-Variable.woff2",
  variable: "--font-geist-mono",
  weight: "100 900",
  display: "swap",
  adjustFontFallback: false,
  fallback: [
    "ui-monospace",
    "SFMono-Regular",
    "Menlo",
    "Monaco",
    "Consolas",
    "Liberation Mono",
    "monospace",
  ],
});

export const geistPixelSquare = localFont({
  src: "./fonts/GeistPixel-Square.woff2",
  variable: "--font-geist-pixel-square",
  weight: "500",
  display: "swap",
  adjustFontFallback: false,
  fallback: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
});

export const geistPixelGrid = localFont({
  src: "./fonts/GeistPixel-Grid.woff2",
  variable: "--font-geist-pixel-grid",
  weight: "500",
  display: "swap",
  adjustFontFallback: false,
  fallback: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
});
