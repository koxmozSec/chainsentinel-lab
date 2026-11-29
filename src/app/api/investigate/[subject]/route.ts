import { NextResponse } from "next/server";
import type { Address, Hash } from "viem";

import { runInvestigation } from "@/lib/orchestrator";
import { selectProviders } from "@/lib/providers";
import { validateInput } from "@/lib/validation";

// ponytail: the investigation runs server-side so the browser never holds a
// provider call and the upstream payloads (5.8 MB sanctions CSV, nested
// explorer JSON) never reach the client. The route is the "typed application
// API" from docs/ARCHITECTURE_SPEC.md §2.
//
// ponytail: this route is dynamic by construction — it reads live sources —
// so it must never be statically cached.

export const dynamic = "force-dynamic";
export const revalidate = 0;
// The live sources are real network calls (the sanctions CSV alone is
// ~5.8 MB), so the handler needs more than the default function budget.
export const maxDuration = 60;

export async function GET(
  request: Request,
  { params }: { params: Promise<{ subject: string }> },
): Promise<NextResponse> {
  const { subject } = await params;
  const url = new URL(request.url);
  const demo = url.searchParams.get("demo") === "1";

  const validated = validateInput(decodeURIComponent(subject));
  if (!validated.ok) {
    return NextResponse.json({ error: validated.reason }, { status: 400 });
  }

  const selection = selectProviders({ demo });
  const subjectType = validated.type;
  const subjectValue =
    subjectType === "address"
      ? (validated.checksummed as Address)
      : (validated.checksummed as Hash);

  const investigation = await runInvestigation({
    network: "ethereum-mainnet",
    subjectType,
    subject: subjectValue,
    blockchain: selection.blockchain,
    risk: selection.risk,
  });

  // A dead upstream must not leave the user staring at an empty screen: fall
  // back to the fixture set and say so in the coverage rows instead of
  // hiding the degradation (docs/PRODUCT_BRIEF.md: keep the app useful with
  // demo fixtures even when APIs are unavailable).
  const chainCoverage = investigation.providerCoverage.find(
    (c) => c.providerId === selection.blockchain.id,
  );
  if (chainCoverage?.status === "unavailable" && !demo) {
    const fallback = selectProviders({ demo: true });
    const fallbackInvestigation = await runInvestigation({
      network: "ethereum-mainnet",
      subjectType,
      subject: subjectValue,
      blockchain: fallback.blockchain,
      risk: fallback.risk,
    });
    return NextResponse.json({
      ...fallbackInvestigation,
      demoMode: true,
      notice:
        "Live sources were unavailable; this result comes from the local demo fixture set.",
    });
  }

  return NextResponse.json({ ...investigation, demoMode: selection.demoMode });
}
