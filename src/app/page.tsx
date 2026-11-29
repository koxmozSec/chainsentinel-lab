import { SearchForm } from "@/components/SearchForm";

const PRINCIPLES = [
  {
    code: "01",
    title: "No global verdict",
    body: "We do not collapse provider outputs into a single safe/unsafe score. Each finding shows the provider, severity, model version, and observed time.",
  },
  {
    code: "02",
    title: "Distinguish no-match from safe",
    body: "No signal found in sources checked is not proof of safety. We surface coverage and provider state explicitly.",
  },
  {
    code: "03",
    title: "Notes stay local",
    body: "Analyst notes live in your browser. Export a case as JSON on demand. Nothing leaves the device unless you trigger an export.",
  },
] as const;

export default function HomePage() {
  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-pixel text-xs text-accent">[ 00 ]</span>
          <p className="label-kicker">Read-only investigation workspace</p>
        </div>
        <h1 className="font-pixel text-3xl sm:text-4xl md:text-5xl leading-[1.08] tracking-tight text-text-primary">
          What happened on-chain?
        </h1>
        <p className="text-sm sm:text-base text-text-secondary max-w-2xl leading-relaxed">
          Enter an Ethereum mainnet address or transaction hash. ChainSentinel
          Lab queries each configured source independently, attributes
          findings to the provider that reported them, and keeps your notes
          on this device.
        </p>
      </header>

      <section className="panel-machined p-5 md:p-7" aria-label="New investigation">
        <SearchForm />
      </section>

      <section aria-label="Investigation principles">
        <div className="flex items-center justify-between mb-3">
          <p className="label-kicker">Operating principles</p>
          <span className="label-kicker hidden sm:inline">
            Forensics bench // Evidence first
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-border border border-border rounded-sm overflow-hidden">
          {PRINCIPLES.map((p) => (
            <article key={p.code} className="bg-surface p-5 flex flex-col">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="font-pixel text-xs text-accent">[{p.code}]</span>
                <span className="h-px flex-1 bg-border" aria-hidden="true" />
              </div>
              <h2 className="font-pixel text-lg text-text-primary leading-snug">
                {p.title}
              </h2>
              <p className="text-xs sm:text-sm text-text-secondary mt-2.5 leading-relaxed">
                {p.body}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
