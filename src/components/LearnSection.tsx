import { GLOSSARY } from "@/data/glossary";
import type { SubjectType } from "@/lib/domain/types";

export function LearnSection({ subjectType }: { subjectType: SubjectType }) {
  const terms =
    subjectType === "transaction"
      ? GLOSSARY.filter((g) =>
          ["Transaction hash", "Wei", "Token transfer"].includes(g.term),
        )
      : GLOSSARY.filter((g) =>
          [
            "EOA (Externally Owned Account)",
            "Contract account",
            "Mixer",
            "Coverage",
            "No signal found in sources checked",
            "Provider-native severity",
          ].includes(g.term),
        );

  return (
    <section aria-labelledby="learn-heading" className="panel-machined p-5 md:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
        <div className="flex items-baseline gap-2.5">
          <span className="section-index" aria-hidden="true">
            06
          </span>
          <h2 id="learn-heading" className="font-pixel text-xl text-text-primary">
            Learn
          </h2>
        </div>
        <span className="label-kicker">Contextual glossary</span>
      </div>

      <p className="text-sm text-text-secondary mt-3 leading-relaxed">
        Plain-language terms relevant to this view. Definitions are not case-specific findings.
      </p>

      <dl className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-px bg-border border border-border">
        {terms.map((t) => (
          <div key={t.term} className="bg-surface-raised/60 p-4">
            <dt className="text-sm font-medium text-text-primary">{t.term}</dt>
            <dd className="text-xs sm:text-sm text-text-secondary mt-1.5 leading-relaxed">
              {t.short}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
