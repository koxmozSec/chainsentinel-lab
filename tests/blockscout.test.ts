import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { BlockscoutProvider } from "@/lib/providers/blockscout";
import { resetAddressSnapshotCache } from "@/lib/providers/blockscout-address";
import { BlockscoutLabelsProvider } from "@/lib/providers/labels";
import type { Address, Hash } from "viem";

const ADDRESS: Address = "0x742d35Cc6634C0532925a3b844Bc454e4438f44e";
const TX: Hash = "0xa7adcfa76b7ff0419fb177cad9599bf30ccb4138205f849d2dc25da8fda454e5";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

beforeEach(() => {
  // The address snapshot is cached in-module; each test needs it cold.
  resetAddressSnapshotCache();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("blockscout provider — address activity", () => {
  it("maps transactions and attaches matching token transfers", async () => {
    const fetchMock = vi.fn(async (input: string | URL | Request) => {
      const url = String(input);
      if (url.includes("/token-transfers")) {
        return jsonResponse({
          items: [
            {
              transaction_hash: TX,
              from: { hash: ADDRESS },
              to: { hash: "0x77134cbC06bC00b66F4c7e623D5fdBF6777635EC" },
              token: {
                address_hash: "0xdAC17F958D2ee523a2206206994597C13D831ec7",
                symbol: "USDT",
                decimals: "6",
              },
              total: { value: "750033750", decimals: "6" },
              timestamp: "2026-11-27T23:09:23.000000Z",
            },
          ],
        });
      }
      return jsonResponse({
        items: [
          {
            hash: TX,
            from: { hash: "0x3f3Ee0a9cAC2d01DB44001eca3E8382fbe40207B" },
            to: { hash: ADDRESS },
            value: "297880000000000",
            status: "ok",
            timestamp: "2026-11-27T18:56:59.000000Z",
            block_number: 26508484,
          },
        ],
      });
    });
    vi.stubGlobal("fetch", fetchMock);

    const res = await new BlockscoutProvider().getAddressActivity(ADDRESS);
    expect(res.status).toBe("success");
    if (res.status !== "success") return;

    expect(res.data).toHaveLength(1);
    const tx = res.data[0]!;
    expect(tx.hash).toBe(TX);
    expect(tx.to).toBe(ADDRESS);
    expect(tx.valueWei).toBe("297880000000000");
    expect(tx.status).toBe("success");
    expect(tx.blockNumber).toBe("26508484");
    expect(tx.evidence.kind).toBe("onchain_fact");
    expect(tx.evidence.providerId).toBe("blockscout");
    expect(tx.explorerUrl).toContain(TX);

    expect(tx.tokenTransfers).toHaveLength(1);
    expect(tx.tokenTransfers?.[0]?.symbol).toBe("USDT");
    expect(tx.tokenTransfers?.[0]?.amountRaw).toBe("750033750");
    expect(tx.tokenTransfers?.[0]?.decimals).toBe(6);
  });

  it("maps a failed transaction to status failed", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        jsonResponse({
          items: [
            {
              hash: TX,
              from: { hash: ADDRESS },
              to: null,
              value: "0",
              status: "failed",
              timestamp: "2026-11-27T18:56:59.000000Z",
            },
          ],
        }),
      ),
    );

    const res = await new BlockscoutProvider().getAddressActivity(ADDRESS);
    expect(res.status).toBe("success");
    if (res.status !== "success") return;
    expect(res.data[0]?.status).toBe("failed");
    expect(res.data[0]?.to).toBeUndefined();
  });

  it("maps HTTP 429 onto the rate_limited provider error", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({}, 429)));
    const res = await new BlockscoutProvider().getAddressActivity(ADDRESS);
    expect(res.status).toBe("unavailable");
    if (res.status !== "unavailable") return;
    expect(res.error).toBe("rate_limited");
  });

  it("maps HTTP 500 onto the unknown provider error", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({}, 500)));
    const res = await new BlockscoutProvider().getAddressActivity(ADDRESS);
    expect(res.status).toBe("unavailable");
    if (res.status !== "unavailable") return;
    expect(res.error).toBe("unknown");
  });
});

describe("blockscout provider — transaction lookup", () => {
  it("returns the transaction with its explorer link", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        const url = String(input);
        if (url.includes("/token-transfers")) return jsonResponse({ items: [] });
        return jsonResponse({
          hash: TX,
          from: { hash: ADDRESS },
          to: { hash: "0x3f3Ee0a9cAC2d01DB44001eca3E8382fbe40207B" },
          value: "1",
          status: "ok",
          timestamp: "2026-11-27T18:56:59.000000Z",
          block_number: 26508484,
        });
      }),
    );

    const res = await new BlockscoutProvider().getTransaction(TX);
    expect(res.status).toBe("success");
    if (res.status !== "success") return;
    expect(res.data.hash).toBe(TX);
    expect(res.data.explorerUrl).toContain(TX);
  });

  it("returns no_match when the provider does not know the hash", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({}, 404)));
    const res = await new BlockscoutProvider().getTransaction(TX);
    expect(res.status).toBe("no_match");
  });
});

describe("blockscout provider — subject profile", () => {
  it("maps label, account kind, balance and scam flag", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        jsonResponse({
          hash: ADDRESS,
          is_contract: true,
          is_scam: false,
          name: "Uniswap V3 Router",
          coin_balance: "571415652613792055391367",
          exchange_rate: 1654.06,
          metadata: { tags: [{ name: "exchange" }] },
        }),
      ),
    );

    const res = await new BlockscoutProvider().getSubjectProfile(ADDRESS);
    expect(res.status).toBe("success");
    if (res.status !== "success") return;
    expect(res.data.label).toBe("Uniswap V3 Router");
    expect(res.data.accountKind).toBe("contract");
    expect(res.data.balanceWei).toBe("571415652613792055391367");
    expect(res.data.exchangeRate).toBeCloseTo(1654.06);
    expect(res.data.tags).toEqual(["exchange"]);
    expect(res.data.sourceUrl).toContain(ADDRESS);
  });
});

describe("blockscout labels provider — risk signals", () => {
  it("reports the scam flag as a third-party report", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        jsonResponse({
          hash: ADDRESS,
          is_scam: true,
          metadata: { tags: [] },
        }),
      ),
    );

    const res = await new BlockscoutLabelsProvider().screenAddress(ADDRESS);
    expect(res.status).toBe("success");
    if (res.status !== "success") return;
    expect(res.data).toHaveLength(1);
    expect(res.data[0]?.kind).toBe("third_party_report");
    expect(res.data[0]?.category).toBe("scam-label");
    expect(res.data[0]?.providerSeverity).toBe("high");
    expect(res.data[0]?.providerId).toBe("blockscout-labels");
  });

  it("reports explorer tags as a separate signal", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        jsonResponse({
          hash: ADDRESS,
          is_scam: false,
          metadata: { tags: [{ name: "exchange" }, { name: "hot wallet" }] },
        }),
      ),
    );

    const res = await new BlockscoutLabelsProvider().screenAddress(ADDRESS);
    expect(res.status).toBe("success");
    if (res.status !== "success") return;
    expect(res.data).toHaveLength(1);
    expect(res.data[0]?.category).toBe("explorer-labels");
    expect(res.data[0]?.rawReference).toContain("exchange");
  });

  it("returns no_match when the address carries no labels", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => jsonResponse({ hash: ADDRESS, is_scam: false, metadata: { tags: [] } })),
    );
    const res = await new BlockscoutLabelsProvider().screenAddress(ADDRESS);
    expect(res.status).toBe("no_match");
  });
});
