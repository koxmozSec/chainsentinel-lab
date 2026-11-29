import type { ProviderCoverage, RiskSignal } from "@/lib/domain/types";
import { isRiskProvider } from "@/lib/domain/types";
import { SeverityChip } from "./StatusBadge";
import { formatTimestamp } from "@/lib/format";

export function SignalsSection({
  signals,
  coverage,
}: {
  signals: RiskSignal[];
  coverage: ProviderCoverage[];
}) {
  const riskCoverage = coverage.filter(
    (c) => isRiskProvider(c.providerId) && c.providerId !== "risk-not-applicable",
  );
  const hasNoSignalConfig = riskCoverage.length > 0;

  return (
    <section aria-labelledby="signals-heading" className="panel-machined p-5 md:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
        <div className="flex items-baseline gap-2.5">
          <span className="section-index" aria-hidden="true">
            03
          </span>
          <h2 id="signals-heading" className="font-pixel text-xl text-text-primary">
            Signals
          </h2>
        </div>
        <span className="label-kicker mono">
          {signals.length} third-party report(s)
        </span>
      </div>

      {signals.length === 0 ? (
        <div className="mt-4 panel-raised p-4 border-l-2 border-l-border-strong text-sm">
          <p className="text-text-primary font-medium">
            No signal found in sources checked.
          </p>
          {hasNoSignalConfig ? (
            <p className="mt-1 text-text-secondary text-xs">
              Absence of a match in checked sources is not proof that an address is safe.
            </p>
          ) : (
            <p className="mt-1 text-text-secondary text-xs">
              Risk source not configured for this subject.
            </p>
          )}
        </div>
      ) : (
        <ul className="mt-4 grid grid-cols-1 gap-3">
          {signals.map((s) => (
            <li
              key={s.id}
              className={`panel-raised p-4 border-l-2 ${
                s.providerSeverity?.toLowerCase() === "high"
                  ? "border-l-high-risk"
                  : s.providerSeverity?.toLowerCase() === "medium"
                    ? "border-l-caution"
                    : "border-l-info"
              }`}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="label-kicker text-text-primary">{s.category}</span>
                <SeverityChip severity={s.providerSeverity} />
                <span className="mono text-xs text-text-secondary">
                  {s.providerId}
                </span>
                <span className="text-[11px] text-text-muted sm:ml-auto mono">
                  {formatTimestamp(s.observedAt)}
                </span>
              </div>
              <p className="mt-2.5 text-sm text-text-primary leading-relaxed">
                {s.explanation}
              </p>
              <div className="mt-3 pt-2.5 border-t border-border flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-text-secondary">
                {s.sourceUrl && (
                  <a
                    href={s.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline text-info hover:text-text-primary"
                  >
                    Provider source
                  </a>
                )}
                {s.providerModelVersion && (
                  <span className="mono">model {s.providerModelVersion}</span>
                )}
                {typeof s.confidence === "number" && (
                  <span className="mono">
                    provider confidence {s.confidence.toFixed(2)} (provider-native)
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
