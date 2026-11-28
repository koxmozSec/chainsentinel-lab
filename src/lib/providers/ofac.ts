import type { Address } from "viem";

import type {
  ProviderError,
  ProviderResult,
  RiskSignal,
  RiskSignalProvider,
} from "@/lib/domain/types";

// US OFAC Specially Designated Nationals (SDN) list — the authoritative
// public sanctions source for addresses. The CSV is fetched from the official
// sanctions list service and cached by the platform (revalidate 6h) so the
// 5.8 MB file is not re-downloaded on every request.
//
// ponytail: the file carries Ethereum addresses inside the free-text
// "Digital Currency Address - ETH 0x…" fields, so the adapter extracts them
// with a strict pattern and keeps the row's entity name and programme as
// the report context. Nothing is inferred beyond what the row states.

const SDN_CSV =
  "https://sanctionslistservice.ofac.treas.gov/api/download/sdn.csv";
const SDN_PAGE = "https://www.treasury.gov/ofac/sdn-list";

const REQUEST_TIMEOUT_MS = 20_000;
/** How long a parsed list stays usable before the file is downloaded again. */
const TTL_MS = 60 * 60 * 6;

const ETH_ADDRESS_RE = /Digital Currency Address - ETH (0x[0-9a-fA-F]{40})/g;

/** Minimal RFC4180-ish row splitter: honours quoted fields with commas. */
function splitCsvRow(row: string): string[] {
  const out: string[] = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < row.length; i += 1) {
    const ch = row[i];
    if (inQuotes) {
      if (ch === '"') {
        if (row[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }
    if (ch === '"') {
      inQuotes = true;
      continue;
    }
    if (ch === ",") {
      out.push(field);
      field = "";
      continue;
    }
    field += ch;
  }
  out.push(field);
  return out.map((f) => f.trim());
}

export type OfacEntry = {
  address: string;
  entity: string;
  programme: string;
};

export function parseOfacRows(csv: string): OfacEntry[] {
  const entries: OfacEntry[] = [];
  const seen = new Set<string>();
  for (const row of csv.split(/\r?\n/)) {
    if (!row.includes("Digital Currency Address - ETH")) continue;
    const cells = splitCsvRow(row);
    const entity = cells[1] ?? "";
    const programme = cells[3] ?? "";
    ETH_ADDRESS_RE.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = ETH_ADDRESS_RE.exec(row)) !== null) {
      const address = match[1] ?? "";
      const key = address.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      entries.push({ address, entity, programme });
    }
  }
  return entries;
}

let cache: { entries: OfacEntry[]; fetchedAt: string; at: number } | null = null;

async function loadEntries(): Promise<
  | { ok: true; entries: OfacEntry[]; fetchedAt: string }
  | { ok: false; error: ProviderError }
> {
  if (cache && Date.now() - cache.at < TTL_MS) {
    return { ok: true, entries: cache.entries, fetchedAt: cache.fetchedAt };
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(SDN_CSV, {
      headers: { accept: "text/csv,*/*" },
      signal: controller.signal,
      // ponytail: no Next.js data cache here — the SDN CSV is ~7.8 MB and
      // Next refuses to cache bodies over 2 MB ("Failed to set Next.js data
      // cache"). The module-level cache below does the job instead.
    });
    if (!res.ok) {
      return {
        ok: false,
        error: res.status === 429 ? "rate_limited" : "unknown",
      };
    }
    const text = await res.text();
    const entries = parseOfacRows(text);
    const fetchedAt = new Date().toISOString();
    cache = { entries, fetchedAt, at: Date.now() };
    return { ok: true, entries, fetchedAt };
  } catch (err) {
    const aborted =
      err instanceof Error &&
      (err.name === "AbortError" || err.message === "The operation was aborted");
    return { ok: false, error: aborted ? "timeout" : "unknown" };
  } finally {
    clearTimeout(timer);
  }
}

export class OfacSanctionsProvider implements RiskSignalProvider {
  readonly id = "ofac-sdn";

  async screenAddress(
    address: Address,
  ): Promise<ProviderResult<RiskSignal[]>> {
    const checkedAt = new Date().toISOString();
    const loaded = await loadEntries();
    if (!loaded.ok) {
      return {
        status: "unavailable",
        sourceId: this.id,
        checkedAt,
        error: loaded.error,
      };
    }
    const hit = loaded.entries.find(
      (e) => e.address.toLowerCase() === address.toLowerCase(),
    );
    if (!hit) {
      return { status: "no_match", sourceId: this.id, checkedAt };
    }
    const programme = hit.programme && hit.programme !== "-0-"
      ? hit.programme
      : "unspecified programme";
    const signal: RiskSignal = {
      id: `ofac:${hit.address.toLowerCase()}`,
      kind: "third_party_report",
      providerId: this.id,
      category: "sanctions-list",
      observedAt: loaded.fetchedAt,
      explanation: `Address appears on the US OFAC SDN list as "${hit.entity}" (programme: ${programme}).`,
      sourceUrl: SDN_PAGE,
      providerSeverity: "high",
      rawReference: hit.entity,
    };
    return { status: "success", data: [signal], checkedAt, sourceId: this.id };
  }

  async healthCheck(): Promise<{ ok: boolean; checkedAt: string }> {
    const loaded = await loadEntries();
    return { ok: loaded.ok, checkedAt: new Date().toISOString() };
  }
}

/** Test helper: drops the module-level cache. */
export function resetOfacCache(): void {
  cache = null;
}
