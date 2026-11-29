"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", code: "01", label: "Investigate", matchPrefix: "/investigate" },
  { href: "/saved", code: "02", label: "Saved cases" },
  { href: "/learn", code: "03", label: "Learning" },
  { href: "/about", code: "04", label: "About" },
] as const;

function isRouteActive(
  pathname: string,
  item: (typeof NAV_ITEMS)[number],
): boolean {
  if (item.href === "/") {
    return pathname === "/" || pathname.startsWith("/investigate");
  }
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function BrandMark() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0 text-accent"
    >
      <rect
        x="2.5"
        y="2.5"
        width="19"
        height="19"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M12 2.5V7M12 17V21.5M2.5 12H7M17 12H21.5"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <rect
        x="9"
        y="9"
        width="6"
        height="6"
        stroke="#EDF1F2"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export function DesktopSidebar() {
  const pathname = usePathname() ?? "/";

  return (
    <aside className="hidden md:flex md:flex-col w-64 shrink-0 border-r border-border bg-surface">
      <div className="px-5 py-5 border-b border-border">
        <Link
          href="/"
          className="flex items-center gap-3 group focus-visible:outline-offset-4"
        >
          <BrandMark />
          <div className="min-w-0">
            <p className="font-pixel text-base leading-tight text-text-primary tracking-tight">
              ChainSentinel
            </p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="font-pixel-grid text-xs tracking-wider text-accent uppercase">
                LAB
              </span>
              <span className="text-[10px] text-text-muted uppercase tracking-widest">
                // BENCH
              </span>
            </div>
          </div>
        </Link>
        <div className="mt-4 px-2.5 py-1.5 bg-canvas border border-border flex items-center justify-between text-[11px] text-text-secondary">
          <span className="uppercase tracking-wider">Ethereum Mainnet</span>
          <span className="text-info uppercase tracking-wider">Read-only</span>
        </div>
      </div>

      <nav aria-label="Primary" className="flex-1 p-3">
        <p className="px-2 pb-2 text-[10px] uppercase tracking-[0.14em] text-text-muted">
          Workspace Modules
        </p>
        <ul className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const active = isRouteActive(pathname, item);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 px-3 py-2.5 text-sm border-l-2 transition-colors ${
                    active
                      ? "bg-surface-raised border-accent text-text-primary font-medium"
                      : "border-transparent text-text-secondary hover:text-text-primary hover:bg-surface-raised/60"
                  }`}
                >
                  <span
                    className={`font-pixel text-xs ${
                      active ? "text-accent" : "text-text-muted"
                    }`}
                  >
                    {item.code}
                  </span>
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-auto p-4 border-t border-border bg-canvas/50 text-[11px] text-text-secondary space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-text-muted uppercase tracking-wider">Mode</span>
          <span>Read-only · No wallet</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-text-muted uppercase tracking-wider">Storage</span>
          <span>Browser-local</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-text-muted uppercase tracking-wider">Build</span>
          <span className="mono text-text-primary">MVP v0.1.0</span>
        </div>
      </div>
    </aside>
  );
}

export function MobileHeader() {
  const pathname = usePathname() ?? "/";

  return (
    <header className="md:hidden border-b border-border bg-surface sticky top-0 z-30">
      <div className="px-4 py-3 flex items-center justify-between gap-2">
        <Link href="/" className="flex items-center gap-2.5 min-w-0">
          <BrandMark />
          <div className="flex items-baseline gap-1.5 min-w-0">
            <span className="font-pixel text-base text-text-primary truncate">
              ChainSentinel
            </span>
            <span className="font-pixel-grid text-xs text-accent">LAB</span>
          </div>
        </Link>
        <span className="shrink-0 px-2 py-0.5 border border-border bg-canvas text-[10px] uppercase tracking-wider text-text-secondary">
          Read-only
        </span>
      </div>
      <nav
        aria-label="Mobile"
        className="grid grid-cols-4 border-t border-border bg-canvas/60"
      >
        {NAV_ITEMS.map((item) => {
          const active = isRouteActive(pathname, item);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`min-h-[44px] px-1 py-2 flex flex-col items-center justify-center gap-0.5 text-[11px] border-b-2 transition-colors ${
                active
                  ? "border-accent bg-surface-raised text-text-primary font-medium"
                  : "border-transparent text-text-secondary hover:text-text-primary"
              }`}
            >
              <span
                className={`font-pixel text-[10px] leading-none ${
                  active ? "text-accent" : "text-text-muted"
                }`}
              >
                {item.code}
              </span>
              <span className="truncate max-w-full">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
