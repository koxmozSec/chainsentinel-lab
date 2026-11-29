export const metadata = { title: "About · ChainSentinel Lab" };

const DATA_SOURCES = [
  {
    id: "blockscout",
    label: "Blockscout — Ethereum mainnet public API",
    description:
      "Address activity, token transfers, transaction details and address metadata (label, balance, scam flag, explorer tags). No API key. Chain facts only; it does not score risk.",
    state: "live",
  },
  {
    id: "ofac-sdn",
    label: "US OFAC SDN list (sanctions)",
    description:
      "The official Specially Designated Nationals list from the US Treasury. Addresses are read from the 'Digital Currency Address - ETH' fields; the entity name and programme are reported verbatim.",
    state: "live",
  },
  {
    id: "blockscout-labels",
    label: "Blockscout address labels (scam flag, explorer tags)",
    description:
      "A second, independent surface from the explorer: whether the address is flagged as a scam address and which entity tags it carries.",
    state: "live",
  },
  {
    id: "fixture-blockchain",
    label: "Local fixture set (demo mode)",
    description:
      "A handful of well-known addresses with illustrative activity. Used when live sources are unavailable or when the demo case is requested explicitly. Demo results are always marked as such.",
    state: "fixture",
  },
  {
    id: "ai-decisions",
    label: "External model signal (not wired)",
    description:
      "Optional. Not yet wired. When added, output must be presented as the vendor's own score and never rescaled.",
    state: "not_configured",
  },
] as const;

function SourceStateBadge({ state }: { state: (typeof DATA_SOURCES)[number]["state"] }) {
  const tone =
    state === "live"
      ? "border-info/50 text-info bg-info/10"
      : state === "fixture"
        ? "border-caution/50 text-caution bg-caution/10"
        : "border-border-strong text-text-secondary bg-surface";
  return (
    <span
      className={`px-2 py-0.5 border rounded-sm text-[11px] uppercase tracking-wider ${tone}`}
    >
      {state}
    </span>
  );
}

export default function AboutPage() {
  return (
    <div className="space-y-6">
      <header className="border-b border-border pb-5">
        <div className="flex items-center gap-2">
          <span className="font-pixel text-xs text-accent">[ 04 ]</span>
          <p className="label-kicker">About</p>
        </div>
        <h1 className="font-pixel text-2xl md:text-3xl mt-1.5 text-text-primary">
          Data sources and limits
        </h1>
        <p className="text-sm text-text-secondary mt-2 max-w-2xl leading-relaxed">
          ChainSentinel Lab is a personal, read-only workspace. It does not
          connect to a wallet, does not sign transactions, and does not store
          notes or evidence on-chain.
        </p>
      </header>

      <section aria-labelledby="sources-heading" className="panel-machined p-5 md:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
          <h2 id="sources-heading" className="font-pixel text-xl text-text-primary">
            Configured sources
          </h2>
          <span className="label-kicker mono">{DATA_SOURCES.length} adapters</span>
        </div>

        <ul className="mt-4 space-y-3">
          {DATA_SOURCES.map((s) => (
            <li key={s.id} className="panel-raised p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="mono text-xs font-medium text-text-primary">
                  {s.id}
                </span>
                <SourceStateBadge state={s.state} />
              </div>
              <p className="text-sm font-medium text-text-primary mt-2">{s.label}</p>
              <p className="text-xs sm:text-sm text-text-secondary mt-1.5 leading-relaxed">
                {s.description}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="limits-heading" className="panel-machined p-5 md:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
          <h2 id="limits-heading" className="font-pixel text-xl text-text-primary">
            What this app does not do
          </h2>
          <span className="label-kicker">Explicit non-goals</span>
        </div>
        <ul className="mt-4 space-y-2 text-xs sm:text-sm text-text-secondary">
          <li className="flex items-start gap-2.5">
            <span className="text-accent mono" aria-hidden="true">
              —
            </span>
            <span>No wallet connection, signing, or transaction broadcasting.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="text-accent mono" aria-hidden="true">
              —
            </span>
            <span>
              No automated safe/unsafe verdict; provider severity is shown
              verbatim.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="text-accent mono" aria-hidden="true">
              —
            </span>
            <span>No authentication, no cloud sync, no account, no billing.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="text-accent mono" aria-hidden="true">
              —
            </span>
            <span>No smart-contract auditing or automated exploit detection.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="text-accent mono" aria-hidden="true">
              —
            </span>
            <span>No token, governance, staking, or token sale.</span>
          </li>
        </ul>
      </section>
    </div>
  );
}
