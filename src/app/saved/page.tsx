"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import type { Investigation } from "@/lib/domain/types";
import { clearCases, deleteCase, loadAllCases } from "@/lib/local-cases";
import { downloadInvestigationJson } from "@/lib/export";
import { formatTimestamp } from "@/lib/format";
import { truncateMiddle } from "@/lib/validation";
import { CopyButton } from "@/components/CopyButton";

export default function SavedPage() {
  const [cases, setCases] = useState<Investigation[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void loadAllCases()
      .then((c) => {
        if (!cancelled) setCases(c);
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : "Could not load saved cases.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function onDelete(id: string) {
    if (!confirm("Delete this case from this browser? Notes cannot be recovered.")) {
      return;
    }
    try {
      await deleteCase(id);
      setCases((prev) => (prev ? prev.filter((c) => c.id !== id) : prev));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Could not delete case.");
    }
  }

  async function onClearAll() {
    if (!confirm("Delete all saved cases from this browser?")) return;
    try {
      await clearCases();
      setCases([]);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Could not clear saved cases.");
    }
  }

  function onExport(inv: Investigation) {
    downloadInvestigationJson(inv);
  }

  if (error) {
    return (
      <div className="panel-machined border-l-2 border-l-high-risk p-5">
        <p className="label-kicker text-high-risk">Local storage error</p>
        <p className="text-high-risk mt-2 text-sm">{error}</p>
        <p className="text-sm text-text-secondary mt-2">
          IndexedDB may be disabled in this browser. Saved cases need browser-local storage.
        </p>
      </div>
    );
  }

  if (cases === null) {
    return (
      <div className="space-y-4" aria-busy="true">
        <p className="text-sm text-text-secondary">Loading saved cases…</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="h-32 panel-raised animate-pulse" />
          <div className="h-32 panel-raised animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-pixel text-xs text-accent">[ 02 ]</span>
            <p className="label-kicker">Saved cases</p>
          </div>
          <h1 className="font-pixel text-2xl md:text-3xl mt-1.5 text-text-primary">
            Browser-local investigations
          </h1>
          <p className="text-sm text-text-secondary mt-2 max-w-2xl leading-relaxed">
            Notes and conclusions live only in this browser. Export a case as
            JSON for backup. Browser-local data is not synced.
          </p>
        </div>
        {cases.length > 0 && (
          <button
            type="button"
            onClick={() => void onClearAll()}
            className="btn-danger shrink-0 self-start sm:self-auto"
          >
            Clear all
          </button>
        )}
      </header>

      <div className="panel px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-text-secondary">
        <span>
          Persistence: <span className="text-text-primary">Stored only in this browser (IndexedDB)</span>
        </span>
        <span className="mono">{cases.length} saved case(s)</span>
      </div>

      {cases.length === 0 ? (
        <div className="panel-machined p-6 space-y-3">
          <p className="text-sm text-text-secondary">
            No saved cases yet. Run an investigation and use{" "}
            <span className="text-text-primary">Save notes</span> or{" "}
            <span className="text-text-primary">Save case locally</span> to keep your work locally.
          </p>
          <Link href="/" className="btn-secondary">
            Start an investigation
          </Link>
        </div>
      ) : (
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {cases.map((c) => (
            <li key={c.id} className="panel-machined p-4 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-border pb-2">
                  <span className="px-2 py-0.5 bg-canvas border border-border text-[11px] uppercase tracking-wider text-accent">
                    {c.subjectType}
                  </span>
                  <span className="text-[11px] text-text-secondary mono">
                    {formatTimestamp(c.updatedAt)}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <p className="mono text-sm text-text-primary break-all">
                    {c.subject ? truncateMiddle(c.subject, 14, 12) : c.id}
                  </p>
                  {c.subject && <CopyButton value={c.subject} />}
                </div>
                {c.notes && (
                  <p className="text-xs text-text-secondary mt-2.5 line-clamp-2 leading-relaxed">
                    {c.notes}
                  </p>
                )}
                {c.conclusion && (
                  <p className="text-xs text-info mt-2 line-clamp-1">
                    Conclusion: {c.conclusion}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-border flex flex-wrap gap-2">
                {c.subject ? (
                  <Link href={`/investigate/${c.subject}`} className="btn-secondary">
                    Open
                  </Link>
                ) : null}
                <button
                  type="button"
                  onClick={() => onExport(c)}
                  className="btn-secondary"
                >
                  Export
                </button>
                <button
                  type="button"
                  onClick={() => void onDelete(c.id)}
                  className="btn-danger ml-auto"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
