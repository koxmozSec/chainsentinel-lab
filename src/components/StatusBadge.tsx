import type { CoverageStatus } from "@/lib/domain/types";

import { COVERAGE_LABELS } from "@/lib/coverage-labels";

const TONE: Record<CoverageStatus, string> = {
  complete: "border-info/50 text-info bg-info/10",
  partial: "border-caution/50 text-caution bg-caution/10",
  unavailable: "border-caution/50 text-caution bg-caution/10",
  not_configured: "border-border-strong text-text-secondary bg-surface",
  insufficient_data: "border-caution/50 text-caution bg-caution/10",
};

const MARKER: Record<CoverageStatus, string> = {
  complete: "■",
  partial: "◐",
  unavailable: "▲",
  not_configured: "○",
  insufficient_data: "◇",
};

export function StatusBadge({ status }: { status: CoverageStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-sm border text-[11px] uppercase tracking-wider font-medium ${TONE[status]}`}
      role="status"
    >
      <span aria-hidden="true" className="text-[10px] leading-none">
        {MARKER[status]}
      </span>
      <span>{COVERAGE_LABELS[status]}</span>
    </span>
  );
}

export function SeverityChip({ severity }: { severity?: string }) {
  if (!severity) return null;
  const normalized = severity.trim().toLowerCase();
  const tone =
    normalized === "high"
      ? "border-high-risk/60 text-high-risk bg-high-risk/10"
      : normalized === "medium"
        ? "border-caution/60 text-caution bg-caution/10"
        : "border-info/60 text-info bg-info/10";
  const marker = normalized === "high" ? "!" : normalized === "medium" ? "▲" : "■";
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-sm border text-[11px] uppercase tracking-wider font-medium ${tone}`}
    >
      <span aria-hidden="true" className="text-[10px] leading-none font-bold">
        {marker}
      </span>
      <span>{severity}</span>
    </span>
  );
}
