import type { Address } from "viem";

import type {
  ProviderError,
  ProviderResult,
  RiskSignal,
  RiskSignalProvider,
} from "@/lib/domain/types";
import { fetchAddressSnapshot } from "./blockscout-address";

// Second, independent risk surface: the explorer's own labels for an
// address (scam flag, verified-entity tags, contract vs EOA). It is a
// different operator from the sanctions list, so a hit here and a hit there
// are two separate reports and are never merged.
//
// ponytail: this reads the same /addresses/{address} payload the chain
// provider fetches for the profile, through a shared in-flight cache, so the
// address is downloaded once per investigation instead of twice.

const EXPLORER = "https://eth.blockscout.com";

type Json = Record<string, unknown>;

function isJson(v: unknown): v is Json {
  return typeof v === "object" && v !== null;
}

function str(v: unknown): string | undefined {
  return typeof v === "string" && v.length > 0 ? v : undefined;
}

export class BlockscoutLabelsProvider implements RiskSignalProvider {
  readonly id = "blockscout-labels";

  async screenAddress(
    address: Address,
  ): Promise<ProviderResult<RiskSignal[]>> {
    const checkedAt = new Date().toISOString();
    let payload: Record<string, unknown>;
    try {
      payload = await fetchAddressSnapshot(address);
    } catch (err) {
      const status = err instanceof Error ? err.message : "";
      const error: ProviderError = status.includes("429")
        ? "rate_limited"
        : status.includes("404")
          ? "not_found"
          : status.includes("abort")
            ? "timeout"
            : "unknown";
      return { status: "unavailable", sourceId: this.id, checkedAt, error };
    }

    const signals: RiskSignal[] = [];
    const sourceUrl = `${EXPLORER}/address/${address}`;

    if (payload.is_scam === true) {
      signals.push({
        id: `blockscout-scam:${address.toLowerCase()}`,
        kind: "third_party_report",
        providerId: this.id,
        category: "scam-label",
        observedAt: checkedAt,
        explanation:
          "The explorer marks this address as a scam address.",
        sourceUrl,
        providerSeverity: "high",
      });
    }

    const metadata = isJson(payload.metadata) ? payload.metadata : undefined;
    const tags = Array.isArray(metadata?.tags)
      ? metadata.tags
          .filter(isJson)
          .map((t) => str(t.name))
          .filter((n): n is string => Boolean(n))
      : [];
    if (tags.length > 0) {
      signals.push({
        id: `blockscout-tags:${address.toLowerCase()}`,
        kind: "third_party_report",
        providerId: this.id,
        category: "explorer-labels",
        observedAt: checkedAt,
        explanation: `Explorer labels for this address: ${tags.join(", ")}.`,
        sourceUrl,
        rawReference: tags.join(", "),
      });
    }

    if (signals.length === 0) {
      return { status: "no_match", sourceId: this.id, checkedAt };
    }
    return { status: "success", data: signals, checkedAt, sourceId: this.id };
  }

  async healthCheck(): Promise<{ ok: boolean; checkedAt: string }> {
    return { ok: true, checkedAt: new Date().toISOString() };
  }
}
