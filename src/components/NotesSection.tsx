"use client";

import { useEffect, useState } from "react";

import { loadCase, saveCase } from "@/lib/local-cases";
import type { Investigation } from "@/lib/domain/types";

export function NotesSection({
  investigationId,
  investigation,
}: {
  investigationId: string;
  investigation?: Omit<Investigation, "notes" | "conclusion">;
}) {
  const [notes, setNotes] = useState("");
  const [conclusion, setConclusion] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  useEffect(() => {
    let cancelled = false;
    void loadCase(investigationId).then((existing) => {
      if (cancelled || !existing) return;
      setNotes(existing.notes);
      setConclusion(existing.conclusion ?? "");
    });
    return () => {
      cancelled = true;
    };
  }, [investigationId]);

  async function onSave() {
    setStatus("saving");
    try {
      const existing = await loadCase(investigationId);
      const base = existing ?? investigation ?? {
        schemaVersion: 1 as const,
        id: investigationId,
        network: "ethereum-mainnet" as const,
        subjectType: "address" as const,
        subject: "",
        queriedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        providerCoverage: [],
        transactions: [],
        signals: [],
      };
      const next: Investigation = {
        ...base,
        id: investigationId,
        notes,
        conclusion: conclusion || undefined,
        updatedAt: new Date().toISOString(),
      };
      await saveCase(next);
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section
      aria-labelledby="notes-heading"
      className="panel-machined border-l-2 border-l-accent p-5 md:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
        <div className="flex items-baseline gap-2.5">
          <span className="section-index" aria-hidden="true">
            05
          </span>
          <h2 id="notes-heading" className="font-pixel text-xl text-text-primary">
            Notes
          </h2>
        </div>
        <span className="px-2 py-0.5 bg-canvas border border-border text-[11px] uppercase tracking-wider text-accent">
          Stored only in this browser
        </span>
      </div>

      <p className="text-sm text-text-secondary mt-3 leading-relaxed">
        Analyst notes are kept locally. They are never sent to providers.
      </p>

      <div className="mt-4 grid grid-cols-1 gap-4">
        <label className="block">
          <span className="label-kicker block mb-1.5">Working notes</span>
          <textarea
            value={notes}
            onChange={(e) => {
              setNotes(e.target.value);
              if (status === "saved") setStatus("idle");
            }}
            rows={5}
            className="w-full p-3 text-sm bg-canvas border border-border-strong rounded-sm text-text-primary placeholder:text-text-muted focus-visible:outline-none focus-visible:border-accent"
            placeholder="What did you observe? What is the evidence?"
          />
        </label>
        <label className="block">
          <span className="label-kicker block mb-1.5">Conclusion (optional)</span>
          <textarea
            value={conclusion}
            onChange={(e) => {
              setConclusion(e.target.value);
              if (status === "saved") setStatus("idle");
            }}
            rows={2}
            className="w-full p-3 text-sm bg-canvas border border-border-strong rounded-sm text-text-primary placeholder:text-text-muted focus-visible:outline-none focus-visible:border-accent"
            placeholder="One-line conclusion, attributed to you, not to any provider."
          />
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void onSave()}
            disabled={status === "saving"}
            className="btn-primary"
          >
            Save notes
          </button>
          {status === "saving" && (
            <span className="text-xs text-text-secondary" role="status">
              Saving…
            </span>
          )}
          {status === "saved" && (
            <span className="text-xs text-info" role="status">
              Saved locally.
            </span>
          )}
          {status === "error" && (
            <span className="text-xs text-high-risk" role="alert">
              Could not save. Check browser storage permissions and retry.
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
