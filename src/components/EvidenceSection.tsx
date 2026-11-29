import type { ChainTransaction, ProviderCoverage, RiskSignal } from "@/lib/domain/types";

export function EvidenceSection({
  coverage,
  transactions,
  signals,
}: {
  coverage: ProviderCoverage[];
  transactions: ChainTransaction[];
  signals: RiskSignal[];
}) {
  return (
    <section aria-labelledby="evidence-heading" className="panel-machined p-5 md:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
        <div className="flex items-baseline gap-2.5">
          <span className="section-index" aria-hidden="true">
            04
          </span>
          <h2 id="evidence-heading" className="font-pixel text-xl text-text-primary">
            Evidence
          </h2>
        </div>
        <span className="label-kicker">Provenance ledger</span>
      </div>

      <p className="text-sm text-text-secondary mt-3 leading-relaxed max-w-3xl">
        Each item below identifies whether it is a chain fact, third-party
        report, or third-party model output. No item is silently rescored.
      </p>

      <ul className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
        {coverage.map((c) => (
          <li
            key={`cov-${c.providerId}`}
            className="panel-raised p-3.5 border-l-2 border-l-border-strong"
          >
            <p className="label-kicker">Provider · {c.providerId}</p>
            <p className="text-sm mt-1.5 text-text-primary">
              Status: <span className="mono">{c.status}</span>
            </p>
            {c.message && (
              <p className="text-xs text-text-secondary mt-1.5 leading-relaxed">
                {c.message}
              </p>
            )}
          </li>
        ))}
        {transactions.map((tx) => (
          <li
            key={`tx-${tx.hash}`}
            className="panel-raised p-3.5 border-l-2 border-l-info"
          >
            <p className="label-kicker text-info">Chain fact · tx</p>
            <p className="text-xs sm:text-sm mt-1.5 mono break-all text-text-primary">
              {tx.hash}
            </p>
            <p className="text-xs text-text-secondary mt-1.5 mono">
              Block {tx.blockNumber ?? "—"} · {tx.status ?? "unknown"}
            </p>
            <p className="text-xs text-text-secondary mt-1.5 leading-relaxed">
              {tx.evidence.explanation}
            </p>
          </li>
        ))}
        {signals.map((s) => (
          <li
            key={`sig-${s.id}`}
            className={`panel-raised p-3.5 border-l-2 ${
              s.providerSeverity?.toLowerCase() === "high"
                ? "border-l-high-risk"
                : "border-l-caution"
            }`}
          >
            <p className="label-kicker text-caution">
              {s.kind === "third_party_report" ? "Third-party report" : "Third-party model"} ·{" "}
              {s.category}
            </p>
            <p className="text-sm mt-1.5 text-text-primary leading-relaxed">
              {s.explanation}
            </p>
            {s.providerModelVersion && (
              <p className="text-xs text-text-secondary mt-1.5 mono">
                Provider model: {s.providerModelVersion}
              </p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
