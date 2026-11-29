"use client";

import { useState } from "react";

import { truncateMiddle } from "@/lib/validation";

export function CopyButton({ value, label = "Copy" }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  async function onClick() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${label} ${truncateMiddle(value, 12, 10)}`}
      className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 border rounded-sm transition-colors cursor-pointer ${
        copied
          ? "border-accent/70 bg-accent/10 text-accent"
          : "border-border-strong bg-canvas text-text-primary hover:bg-surface-hover hover:border-text-secondary"
      }`}
    >
      {copied ? (
        <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            d="M3 8.5L6.5 12L13 4.5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="square"
          />
        </svg>
      ) : (
        <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <rect x="5" y="5" width="8.5" height="8.5" stroke="currentColor" strokeWidth="1.4" />
          <path d="M11 5V2.5H2.5V11H5" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      )}
      <span>{copied ? "Copied" : label}</span>
    </button>
  );
}
