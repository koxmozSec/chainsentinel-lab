"use client";

import { useEffect, useState } from "react";

import type { Investigation } from "@/lib/domain/types";
import { loadCase, saveCase } from "@/lib/local-cases";
import { downloadInvestigationJson } from "@/lib/export";

import { ActivitySection } from "./ActivitySection";
import { EvidenceSection } from "./EvidenceSection";
import { LearnSection } from "./LearnSection";
import { NotesSection } from "./NotesSection";
import { OverviewSection } from "./OverviewSection";
import { SignalsSection } from "./SignalsSection";
import { CopyButton } from "./CopyButton";
import { StatusBadge } from "./StatusBadge";
import { formatTimestamp } from "@/lib/format";
import { truncateMiddle, validateInput } from "@/lib/validation";

type State =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "ready"; investigation: Omit<Investigation, "notes" | "conclusion"> }
  | { kind: "error"; message: string };

const SECTION_LINKS = [
  { href: "#overview-heading", code: "01", label: "Overview" },
  { href: "#activity-heading", code: "02", label: "Activity" },
  { href: "#signals-heading", code: "03", label: "Signals" },
  { href: "#evidence-heading", code: "04", label: "Evidence" },
  { href: "#notes-heading", code: "05", label: "Notes" },
  { href: "#learn-heading", code: "06", label: "Learn" },
] as const;

export function InvestigationResult({
  subject,
  demo = false,
}: {
  subject: string;
  demo?: boolean;
}) {
  const [state, setState] = useState<State>({ kind: "idle" });
  const [saveFeedback, setSaveFeedback] = useState<"idle" | "saved" | "error">("idle");

  useEffect(() => {
    const v = validateInput(subject);
    if (!v.ok) {
      setState({ kind: "error", message: v.reason });
      return;
    }
    let cancelled = false;
    setState({ kind: "loading" });
    setSaveFeedback("idle");
    (async () => {
      try {
        // The investigation runs server-side: the browser only receives the
        // normalised domain objects, never a provider payload.
        const query = demo ? "?demo=1" : "";
        const res = await fetch(
          `/api/investigate/${encodeURIComponent(v.checksummed)}${query}`,
          { cache: "no-store" },
        );
        const payload = await res.json();
        if (!res.ok) {
          throw new Error(payload?.error ?? `status ${res.status}`);
        }
        if (!cancelled) setState({ kind: "ready", investigation: payload });
      } catch (err) {
        if (!cancelled) {
          setState({
            kind: "error",
            message: err instanceof Error ? err.message : "Investigation failed.",
          });
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [subject, demo]);

  if (state.kind === "error") {
    return (
      <section className="panel-machined border-l-2 border-l-high-risk p-6">
        <p className="label-kicker text-high-risk">Validation / Query Error</p>
        <h1 className="font-pixel text-2xl mt-1 text-text-primary">
          Could not investigate
        </h1>
        <p className="text-high-risk mt-3 text-sm">{state.message}</p>
        <p className="text-xs text-text-secondary mt-3 break-all">
          Subject: <span className="mono text-text-primary">{subject}</span>
        </p>
      </section>
    );
  }

  if (state.kind === "loading" || state.kind === "idle") {
    return (
      <section className="panel-machined p-6" aria-busy="true">
        <p className="label-kicker text-accent">Querying configured sources</p>
        <h1 className="font-pixel text-2xl mt-1 text-text-primary">
          Querying sources…
        </h1>
        <p className="text-sm text-text-secondary mt-2">
          Subject: <span className="mono text-text-primary">{truncateMiddle(subject, 14, 12)}</span>
        </p>
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="h-24 panel-raised animate-pulse" />
          <div className="h-24 panel-raised animate-pulse" />
          <div className="h-24 panel-raised animate-pulse md:col-span-2" />
        </div>
      </section>
    );
  }

  const inv = state.investigation;

  async function onSave() {
    try {
      const existing = await loadCase(inv.id);
      const full: Investigation = {
        ...inv,
        notes: existing?.notes ?? "",
        conclusion: existing?.conclusion,
      };
      await saveCase(full);
      setSaveFeedback("saved");
    } catch {
      setSaveFeedback("error");
    }
  }

  function onExport() {
    const full: Investigation = { ...inv, notes: "" };
    downloadInvestigationJson(full);
  }

  return (
    <div className="space-y-6">
      <header className="panel-machined p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2 py-0.5 bg-canvas border border-border-strong text-[11px] uppercase tracking-wider text-accent font-medium">
              {inv.subjectType === "address" ? "Address" : "Transaction"}
            </span>
            <span className="text-xs uppercase tracking-wider text-text-secondary">
              Ethereum Mainnet
            </span>
            {inv.demoMode && (
              <span className="px-2 py-0.5 bg-caution/10 border border-caution/50 text-[11px] uppercase tracking-wider text-caution">
                Demo fixture
              </span>
            )}
          </div>
          <span className="text-xs text-text-secondary mono">
            queried {formatTimestamp(inv.queriedAt)}
          </span>
        </div>

        <div className="mt-4 p-3 bg-canvas border border-border rounded-sm flex flex-wrap items-center justify-between gap-3">
          <h1 className="mono text-sm sm:text-base break-all text-text-primary">
            {inv.subject}
          </h1>
          <CopyButton value={inv.subject} />
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {inv.providerCoverage.map((c) => (
            <div
              key={c.providerId}
              className="inline-flex items-center gap-2 px-2 py-1 bg-surface-raised border border-border rounded-sm"
            >
              <span className="mono text-[11px] text-text-secondary">
                {c.providerId}
              </span>
              <StatusBadge status={c.status} />
            </div>
          ))}
        </div>

        <div className="mt-4 pt-4 border-t border-border flex flex-wrap items-center gap-2.5">
          <button type="button" onClick={() => void onSave()} className="btn-secondary">
            Save case locally
          </button>
          <button type="button" onClick={onExport} className="btn-secondary">
            Export JSON
          </button>
          {saveFeedback === "saved" && (
            <span className="text-xs text-info" role="status">
              Saved locally in this browser.
            </span>
          )}
          {saveFeedback === "error" && (
            <span className="text-xs text-high-risk" role="alert">
              Could not save locally. IndexedDB may be disabled.
            </span>
          )}
        </div>
      </header>

      <nav
        aria-label="Investigation sections"
        className="panel px-3 py-2 flex items-center gap-1.5 overflow-x-auto"
      >
        {SECTION_LINKS.map((s) => (
          <a
            key={s.href}
            href={s.href}
            className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-text-secondary hover:text-text-primary hover:bg-surface-raised rounded-sm border border-transparent hover:border-border transition-colors"
          >
            <span className="font-pixel text-[10px] text-accent">{s.code}</span>
            <span>{s.label}</span>
          </a>
        ))}
      </nav>

      <OverviewSection
        subjectType={inv.subjectType}
        subject={inv.subject}
        coverage={inv.providerCoverage}
        profile={inv.subjectProfile}
      />

      <ActivitySection transactions={inv.transactions} />
      <SignalsSection signals={inv.signals} coverage={inv.providerCoverage} />
      <EvidenceSection
        coverage={inv.providerCoverage}
        transactions={inv.transactions}
        signals={inv.signals}
      />
      <NotesSection investigationId={inv.id} investigation={inv} />
      <LearnSection subjectType={inv.subjectType} />
    </div>
  );
}
