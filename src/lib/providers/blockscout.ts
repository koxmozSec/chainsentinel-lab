import type { Address, Hash } from "viem";

import type {
  BlockchainDataProvider,
  ChainTransaction,
  ProviderError,
  ProviderResult,
  SubjectProfile,
  TokenTransfer,
} from "@/lib/domain/types";
import { fetchAddressSnapshot } from "./blockscout-address";

// Blockscout (Ethereum mainnet, public instance) — open API, no key, CORS
// enabled. Two endpoints matter here:
//   GET /api/v2/addresses/{address}/transactions
//   GET /api/v2/addresses/{address}/token-transfers
//   GET /api/v2/transactions/{hash}
//   GET /api/v2/addresses/{address}   (labels, balance, scam flag)
//
// ponytail: the responses are large and nested, so everything is projected
// onto the domain shape here and nothing else in the app touches the raw
// payload. That keeps the provider boundary honest (docs/ARCHITECTURE_SPEC.md
// §6: "raw responses are not sent to the UI unless necessary").

const API = "https://eth.blockscout.com/api/v2";
const EXPLORER = "https://eth.blockscout.com";

const REQUEST_TIMEOUT_MS = 12_000;
const DEFAULT_ITEMS = 25;

type Json = Record<string, unknown>;

function isJson(v: unknown): v is Json {
  return typeof v === "object" && v !== null;
}

function str(v: unknown): string | undefined {
  return typeof v === "string" && v.length > 0 ? v : undefined;
}

function num(v: unknown): number | undefined {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && v.trim() !== "") {
    const n = Number(v);
    if (Number.isFinite(n)) return n;
  }
  return undefined;
}

/** Blockscout nests addresses as { hash, ... }. */
function hashOf(v: unknown): string | undefined {
  if (!isJson(v)) return undefined;
  return str(v.hash);
}

function explorerTx(hash: string): string {
  return `${EXPLORER}/tx/${hash}`;
}

function explorerAddress(address: string): string {
  return `${EXPLORER}/address/${address}`;
}

/** Map an HTTP status onto the domain's typed provider errors. */
function errorForStatus(status: number): ProviderError {
  if (status === 404) return "not_found";
  if (status === 429) return "rate_limited";
  if (status === 401 || status === 403) return "unauthorized";
  if (status >= 500) return "unknown";
  return "malformed_response";
}

async function getJson(
  path: string,
): Promise<{ ok: true; data: unknown } | { ok: false; error: ProviderError }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(`${API}${path}`, {
      headers: { accept: "application/json" },
      signal: controller.signal,
      // Next.js caches route handlers' GET fetches by default only when
      // opted in; an explicit revalidate keeps the UI fast without hammering
      // the public API.
      next: { revalidate: 30 },
    } as unknown as RequestInit);
    if (!res.ok) return { ok: false, error: errorForStatus(res.status) };
    return { ok: true, data: await res.json() };
  } catch (err) {
    const aborted =
      err instanceof Error &&
      (err.name === "AbortError" || err.message === "The operation was aborted");
    return { ok: false, error: aborted ? "timeout" : "unknown" };
  } finally {
    clearTimeout(timer);
  }
}

function itemsOf(payload: unknown): Json[] {
  if (!isJson(payload)) return [];
  const items = payload.items;
  return Array.isArray(items) ? items.filter(isJson) : [];
}

function mapTransfer(item: Json): TokenTransfer | undefined {
  const token = isJson(item.token) ? item.token : undefined;
  // Blockscout's token object carries `address_hash` (the token contract),
  // not `hash` like the address objects do.
  const tokenAddress = hashOf(token) ?? str(token?.address_hash);
  const from = hashOf(item.from);
  const to = hashOf(item.to);
  const total = isJson(item.total) ? item.total : undefined;
  const raw = str(total?.value);
  if (!tokenAddress || !from || !to || !raw) return undefined;
  const decimals = num(total?.decimals) ?? num(token?.decimals);
  return {
    tokenAddress: tokenAddress as Address,
    symbol: str(token?.symbol),
    amountRaw: raw,
    decimals: decimals === undefined ? undefined : Number(decimals),
    from: from as Address,
    to: to as Address,
  };
}

function mapTransaction(
  item: Json,
  transfersByTx: Map<string, TokenTransfer[]>,
): ChainTransaction | undefined {
  const hash = str(item.hash);
  const from = hashOf(item.from);
  if (!hash || !from) return undefined;
  const to = hashOf(item.to);
  const statusRaw = (str(item.status) ?? "").toLowerCase();
  const status: ChainTransaction["status"] =
    statusRaw === "ok"
      ? "success"
      : statusRaw === "failed"
        ? "failed"
        : "unknown";
  const timestamp = str(item.timestamp);
  const transfers = transfersByTx.get(hash);
  return {
    hash: hash as Hash,
    from: from as Address,
    to: to ? (to as Address) : undefined,
    valueWei: str(item.value),
    blockNumber: item.block_number === undefined ? undefined : String(item.block_number),
    timestamp,
    status,
    tokenTransfers: transfers && transfers.length > 0 ? transfers : undefined,
    explorerUrl: explorerTx(hash),
    evidence: {
      id: `onchain:${hash}`,
      kind: "onchain_fact",
      providerId: "blockscout",
      observedAt: timestamp ?? new Date().toISOString(),
      explanation:
        "Transaction as indexed by Blockscout (Ethereum mainnet public API).",
      sourceUrl: explorerTx(hash),
    },
  };
}

export class BlockscoutProvider implements BlockchainDataProvider {
  readonly id = "blockscout";

  async getAddressActivity(
    address: Address,
  ): Promise<ProviderResult<ChainTransaction[]>> {
    const checkedAt = new Date().toISOString();
    const [txRes, transferRes] = await Promise.all([
      getJson(
        `/addresses/${address}/transactions?items_count=${DEFAULT_ITEMS}`,
      ),
      getJson(
        `/addresses/${address}/token-transfers?items_count=${DEFAULT_ITEMS}`,
      ),
    ]);

    if (!txRes.ok) {
      return {
        status: "unavailable",
        sourceId: this.id,
        checkedAt,
        error: txRes.error,
      };
    }

    const transfersByTx = new Map<string, TokenTransfer[]>();
    if (transferRes.ok) {
      for (const item of itemsOf(transferRes.data)) {
        const txHash = str(item.transaction_hash);
        const transfer = mapTransfer(item);
        if (!txHash || !transfer) continue;
        const list = transfersByTx.get(txHash) ?? [];
        list.push(transfer);
        transfersByTx.set(txHash, list);
      }
    }

    const transactions = itemsOf(txRes.data)
      .map((item) => mapTransaction(item, transfersByTx))
      .filter((tx): tx is ChainTransaction => tx !== undefined);

    return { status: "success", data: transactions, checkedAt, sourceId: this.id };
  }

  async getTransaction(hash: Hash): Promise<ProviderResult<ChainTransaction>> {
    const checkedAt = new Date().toISOString();
    const res = await getJson(`/transactions/${hash}`);
    if (!res.ok) {
      if (res.error === "not_found") {
        return { status: "no_match", sourceId: this.id, checkedAt };
      }
      return {
        status: "unavailable",
        sourceId: this.id,
        checkedAt,
        error: res.error,
      };
    }
    if (!isJson(res.data)) {
      return {
        status: "unavailable",
        sourceId: this.id,
        checkedAt,
        error: "malformed_response",
      };
    }
    const transfersByTx = new Map<string, TokenTransfer[]>();
    const transferRes = await getJson(
      `/transactions/${hash}/token-transfers?items_count=${DEFAULT_ITEMS}`,
    );
    if (transferRes.ok) {
      const list: TokenTransfer[] = [];
      for (const item of itemsOf(transferRes.data)) {
        const transfer = mapTransfer(item);
        if (transfer) list.push(transfer);
      }
      if (list.length > 0) transfersByTx.set(hash, list);
    }
    const tx = mapTransaction(res.data, transfersByTx);
    if (!tx) {
      return {
        status: "unavailable",
        sourceId: this.id,
        checkedAt,
        error: "malformed_response",
      };
    }
    return { status: "success", data: tx, checkedAt, sourceId: this.id };
  }

  async getSubjectProfile(
    address: Address,
  ): Promise<ProviderResult<SubjectProfile>> {
    const checkedAt = new Date().toISOString();
    let data: Record<string, unknown>;
    try {
      data = await fetchAddressSnapshot(address);
    } catch (err) {
      const status = err instanceof Error ? err.message : "";
      const error: ProviderError = status.includes("429")
        ? "rate_limited"
        : status.includes("404")
          ? "not_found"
          : status.includes("abort")
            ? "timeout"
            : "unknown";
      return {
        status: "unavailable",
        sourceId: this.id,
        checkedAt,
        error,
      };
    }

    const metadata = isJson(data.metadata) ? data.metadata : undefined;
    const tags = Array.isArray(metadata?.tags)
      ? metadata.tags
          .filter(isJson)
          .map((t) => str(t.name))
          .filter((n): n is string => Boolean(n))
      : undefined;
    const profile: SubjectProfile = {
      providerId: this.id,
      label: str(data.name),
      accountKind: data.is_contract === true ? "contract" : "eoa",
      isScam: data.is_scam === true ? true : undefined,
      tags: tags && tags.length > 0 ? tags : undefined,
      balanceWei: str(data.coin_balance),
      exchangeRate: num(data.exchange_rate),
      observedAt: checkedAt,
      sourceUrl: explorerAddress(address),
    };
    return { status: "success", data: profile, checkedAt, sourceId: this.id };
  }
}
