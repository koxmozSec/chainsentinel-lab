import Link from "next/link";
import { InvestigationResult } from "@/components/InvestigationResult";

type Params = Promise<{ subject: string }>;
type Search = Promise<{ demo?: string }>;

export default async function InvestigationPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Search;
}) {
  const { subject } = await params;
  const { demo } = await searchParams;
  return (
    <div className="space-y-4">
      <nav aria-label="Breadcrumb" className="flex items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-3 py-1.5 text-xs uppercase tracking-wider border border-border bg-surface hover:bg-surface-raised hover:border-border-strong text-text-secondary hover:text-text-primary rounded-sm transition-colors"
        >
          <span aria-hidden="true">←</span>
          <span>New investigation</span>
        </Link>
        <span className="label-kicker hidden sm:inline">
          Case Workspace // Ethereum Mainnet
        </span>
      </nav>
      <InvestigationResult subject={subject} demo={demo === "1"} />
    </div>
  );
}

export async function generateMetadata({ params }: { params: Params }) {
  const { subject } = await params;
  return { title: `Investigation · ${subject.slice(0, 10)}…` };
}
