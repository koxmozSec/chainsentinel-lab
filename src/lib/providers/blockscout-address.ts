// Shared snapshot of the Blockscout address endpoint.
//
// The chain provider (profile) and the labels provider (risk) both need the
// same address record. Fetching it twice doubles the load on a public API
// and, when the explorer is cold, the second call is the one that blows the
// orchestrator's budget. One in-flight promise per address, reused for a
// short window, keeps both surfaces consistent and cheap.

const API = "https://eth.blockscout.com/api/v2";
const TTL_MS = 60_000;
// ponytail: the explorer's address endpoint can take ~20 s when it is cold
// (its own upstream cache miss) and ~1 s once warm. The budget covers the
// cold path; the shared promise below means the wait is paid once per
// address per minute, not once per provider.
const REQUEST_TIMEOUT_MS = 25_000;

export type AddressSnapshot = Record<string, unknown>;

const cache = new Map<string, { at: number; promise: Promise<AddressSnapshot> }>();

export function fetchAddressSnapshot(
  address: string,
): Promise<AddressSnapshot> {
  const hit = cache.get(address);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.promise;

  const promise = (async (): Promise<AddressSnapshot> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const res = await fetch(`${API}/addresses/${address}`, {
        headers: { accept: "application/json" },
        signal: controller.signal,
        next: { revalidate: 60 },
      } as unknown as RequestInit);
      if (!res.ok) throw new Error(`blockscout_status_${res.status}`);
      const data = (await res.json()) as unknown;
      if (typeof data !== "object" || data === null) {
        throw new Error("blockscout_malformed");
      }
      return data as AddressSnapshot;
    } finally {
      clearTimeout(timer);
    }
  })();

  // A failed fetch must not poison the cache for the next caller.
  promise.catch(() => cache.delete(address));

  cache.set(address, { at: Date.now(), promise });
  return promise;
}

/** Test helper: drops the cached snapshots. */
export function resetAddressSnapshotCache(): void {
  cache.clear();
}
