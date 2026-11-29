import type { ChainTransaction } from "@/lib/domain/types";
import { formatTimestampShort, transactionLabel } from "@/lib/format";
import { truncateMiddle } from "@/lib/validation";
import { CopyButton } from "./CopyButton";

function TxStatusTag({ status }: { status?: ChainTransaction["status"] }) {
  const s = status ?? "unknown";
  const tone =
    s === "failed"
      ? "border-high-risk/50 text-high-risk bg-high-risk/10"
      : s === "success"
        ? "border-info/50 text-info bg-info/10"
        : "border-border-strong text-text-secondary bg-surface";
  return (
    <span
      className={`inline-flex items-center px-1.5 py-0.5 border rounded-sm text-[11px] uppercase tracking-wider ${tone}`}
    >
      {s}
    </span>
  );
}

export function ActivitySection({ transactions }: { transactions: ChainTransaction[] }) {
  return (
    <section aria-labelledby="activity-heading" className="panel-machined p-5 md:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
        <div className="flex items-baseline gap-2.5">
          <span className="section-index" aria-hidden="true">
            02
          </span>
          <h2 id="activity-heading" className="font-pixel text-xl text-text-primary">
            Activity
          </h2>
        </div>
        <span className="label-kicker mono">
          {transactions.length} on-chain row(s)
        </span>
      </div>

      {transactions.length === 0 ? (
        <div className="mt-4 panel-raised p-4 text-sm">
          <p className="text-text-primary">
            No activity returned from the configured source.
          </p>
          <p className="text-text-secondary text-xs mt-1">
            Empty activity is not proof the address is unused.
          </p>
        </div>
      ) : (
        <>
          <div className="mt-4 hidden md:block overflow-x-auto border border-border rounded-sm">
            <table className="w-full text-sm tabular border-collapse">
              <thead className="bg-canvas text-text-secondary text-[11px] uppercase tracking-[0.08em]">
                <tr>
                  <th className="text-left py-2.5 px-3 border-b border-border">
                    Time (UTC)
                  </th>
                  <th className="text-left py-2.5 px-3 border-b border-border">
                    Hash
                  </th>
                  <th className="text-left py-2.5 px-3 border-b border-border">
                    From → To
                  </th>
                  <th className="text-right py-2.5 px-3 border-b border-border">
                    Value
                  </th>
                  <th className="text-left py-2.5 px-3 border-b border-border">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <tr
                    key={tx.hash}
                    className="border-t border-border hover:bg-surface-raised/60 transition-colors"
                  >
                    <td className="py-2.5 px-3 mono text-xs text-text-secondary whitespace-nowrap">
                      {formatTimestampShort(tx.timestamp)}
                    </td>
                    <td className="py-2.5 px-3 mono text-xs whitespace-nowrap">
                      <span className="text-text-primary">
                        {truncateMiddle(tx.hash, 10, 8)}
                      </span>
                      <span className="inline-block ml-2 align-middle">
                        <CopyButton value={tx.hash} label="Copy hash" />
                      </span>
                      {tx.explorerUrl && (
                        <a
                          href={tx.explorerUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ml-2.5 underline text-info hover:text-text-primary"
                        >
                          Explorer
                        </a>
                      )}
                    </td>
                    <td className="py-2.5 px-3 mono text-xs whitespace-nowrap text-text-secondary">
                      <span className="text-text-primary">
                        {truncateMiddle(tx.from, 8, 6)}
                      </span>{" "}
                      →{" "}
                      <span className="text-text-primary">
                        {tx.to ? truncateMiddle(tx.to, 8, 6) : "—"}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right mono text-xs text-text-primary whitespace-nowrap">
                      {transactionLabel(tx)}
                    </td>
                    <td className="py-2.5 px-3 text-xs whitespace-nowrap">
                      <TxStatusTag status={tx.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="mt-4 md:hidden space-y-2.5">
            {transactions.map((tx) => (
              <li key={tx.hash} className="panel-raised p-3.5 space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2 border-b border-border pb-2">
                  <span className="mono text-text-secondary">
                    {formatTimestampShort(tx.timestamp)}
                  </span>
                  <TxStatusTag status={tx.status} />
                </div>

                <div>
                  <p className="label-kicker">Hash</p>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <span className="mono text-text-primary break-all">
                      {truncateMiddle(tx.hash, 12, 10)}
                    </span>
                    <CopyButton value={tx.hash} label="Copy hash" />
                    {tx.explorerUrl && (
                      <a
                        href={tx.explorerUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline text-info hover:text-text-primary"
                      >
                        Explorer
                      </a>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2 pt-1">
                  <div>
                    <p className="label-kicker">From → To</p>
                    <p className="mt-0.5 mono text-text-primary break-all">
                      {truncateMiddle(tx.from, 8, 6)} →{" "}
                      {tx.to ? truncateMiddle(tx.to, 8, 6) : "—"}
                    </p>
                  </div>
                  <div>
                    <p className="label-kicker">Value</p>
                    <p className="mt-0.5 mono text-text-primary font-medium">
                      {transactionLabel(tx)}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
