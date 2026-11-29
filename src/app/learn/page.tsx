import { GLOSSARY } from "@/data/glossary";

export const metadata = { title: "Learning · ChainSentinel Lab" };

export default function LearnPage() {
  return (
    <div className="space-y-6">
      <header className="border-b border-border pb-5">
        <div className="flex items-center gap-2">
          <span className="font-pixel text-xs text-accent">[ 03 ]</span>
          <p className="label-kicker">Learning</p>
        </div>
        <h1 className="font-pixel text-2xl md:text-3xl mt-1.5 text-text-primary">
          Plain-language glossary
        </h1>
        <p className="text-sm text-text-secondary mt-2 max-w-2xl leading-relaxed">
          Definitions used across the app. Educational content is kept
          separate from case-specific findings.
        </p>
      </header>

      <dl className="grid grid-cols-1 md:grid-cols-2 gap-px bg-border border border-border rounded-sm overflow-hidden">
        {GLOSSARY.map((g, idx) => (
          <article key={g.term} className="bg-surface p-5">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="font-pixel text-xs text-accent">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <span className="label-kicker">Definition</span>
            </div>
            <dt className="font-pixel text-base text-text-primary">{g.term}</dt>
            <dd className="text-xs sm:text-sm text-text-secondary mt-2 leading-relaxed">
              {g.short}
            </dd>
          </article>
        ))}
      </dl>
    </div>
  );
}
