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
      <nav className="text-xs text-text-secondary">
        <a href="/" className="hover:text-text-primary underline">
          ← New investigation
        </a>
      </nav>
      <InvestigationResult subject={subject} demo={demo === "1"} />
    </div>
  );
}

export async function generateMetadata({ params }: { params: Params }) {
  const { subject } = await params;
  return { title: `Investigation · ${subject.slice(0, 10)}…` };
}