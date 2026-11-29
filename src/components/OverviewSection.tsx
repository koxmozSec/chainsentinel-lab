import { CopyButton } from "./CopyButton";
import { StatusBadge } from "./StatusBadge";
import type {
  ProviderCoverage,
  SubjectProfile,
  SubjectType,
} from "@/lib/domain/types";
import { formatEth, formatTimestamp } from "@/lib/format";

export function OverviewSection({
  subjectType,
  subject,
  coverage,
  profile,
}: {
  subjectType: SubjectType;
  subject: string;
  coverage: ProviderCoverage[];
  profile?: SubjectProfile;
}) {
  return (
    <section aria-labelledby="overview-heading" className="panel-machined p-5 md:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
        <div className="flex items-baseline gap-2.5">
          <span className="section-index" aria-hidden="true">
            01
          </span>
          <h2 id="overview-heading" className="font-pixel text-xl text-text-primary">
            Overview
          </h2>
        </div>
        <span className="label-kicker">onchain_fact + provider metadata</span>
      </div>

      <dl className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-px bg-border border border-border text-sm">
        <div className="bg-surface-raised/60 p-3.5">
          <dt className="label-kicker">Subject kind</dt>
          <dd className="mt-1 text-text-primary font-medium">
            {subjectType === "address" ? "Ethereum address" : "Transaction hash"}
          </dd>
        </div>

        {profile ? (
          <>
            <div className="bg-surface-raised/60 p-3.5">
              <dt className="label-kicker">Label</dt>
              <dd className="mt-1 text-text-primary">{profile.label ?? "—"}</dd>
            </div>
            <div className="bg-surface-raised/60 p-3.5">
              <dt className="label-kicker">Account kind</dt>
              <dd className="mt-1 text-text-primary uppercase">
                {profile.accountKind ?? "—"}
              </dd>
            </div>
            <div className="bg-surface-raised/60 p-3.5">
              <dt className="label-kicker">Balance</dt>
              <dd className="mt-1 mono text-text-primary">
                {formatEth(profile.balanceWei)}
              </dd>
            </div>
            <div className="bg-surface-raised/60 p-3.5 md:col-span-2">
              <dt className="label-kicker">Explorer tags</dt>
              <dd className="mt-1 text-text-primary">
                {profile.tags?.length ? profile.tags.join(", ") : "—"}
              </dd>
            </div>
          </>
        ) : null}

        <div className="bg-surface-raised/60 p-3.5 md:col-span-2">
          <dt className="label-kicker">Subject</dt>
          <dd className="mt-1.5 flex flex-wrap items-center gap-2 mono text-xs sm:text-sm break-all text-text-primary">
            <span>{subject}</span>
            <CopyButton value={subject} />
          </dd>
        </div>

        {profile?.sourceUrl ? (
          <div className="bg-surface-raised/60 p-3.5 md:col-span-2">
            <dt className="label-kicker">Profile source</dt>
            <dd className="mt-1 text-sm">
              <a
                href={profile.sourceUrl}
                target="_blank"
                rel="noopener"
                className="underline text-info hover:text-text-primary"
              >
                {profile.providerId}
              </a>
              <span className="text-text-secondary mono text-xs">
                {" "}
                · observed {formatTimestamp(profile.observedAt)}
              </span>
            </dd>
          </div>
        ) : null}
      </dl>

      <div className="mt-6">
        <h3 className="label-kicker mb-2.5">Source coverage</h3>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {coverage.map((c) => (
            <li key={c.providerId} className="panel-raised p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="mono text-xs font-medium text-text-primary">
                  {c.providerId}
                </span>
                <StatusBadge status={c.status} />
              </div>
              {c.message && (
                <p className="text-xs text-text-secondary mt-2 leading-relaxed">
                  {c.message}
                </p>
              )}
              {c.checkedAt && (
                <p className="text-[11px] text-text-muted mt-2 mono">
                  {formatTimestamp(c.checkedAt)}
                </p>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
