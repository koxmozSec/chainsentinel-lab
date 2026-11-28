import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  OfacSanctionsProvider,
  parseOfacRows,
  resetOfacCache,
} from "@/lib/providers/ofac";
import type { Address } from "viem";

const SANCTIONED: Address = "0x098B716B8Aaf21512996dC57EB0615e2383E2f96";
const CLEAN: Address = "0x742d35Cc6634C0532925a3b844Bc454e4438f44e";

const SDN_CSV = [
  '27307,"LAZARUS GROUP",-0- ,"DPRK3",-0- ,-0- ,-0- ,-0- ,-0- ,-0- ,-0- ,"Digital Currency Address - ETH 0x098B716B8Aaf21512996dC57EB0615e2383E2f96; alt. Digital Currency Address - ETH 0xa0e1c89Ef1a489c9C7dE96311eD5Ce5D32c20E4B; alt. Digital Currency Address - ETH 0x3Cffd56B47B7b41c56258D9C7731ABaDc360E073"',
  '24003,"MESRI, Behzad","individual","CYBER2",-0- ,-0- ,-0- ,-0- ,-0- ,-0- ,-0- ,"DOB 26 Aug 1988; nationality Iran; Digital Currency Address - ETH 0x252a8bd2319d8a555b872990601221b3a2053bce"',
  '36,"AEROCARIBBEAN AIRLINES",-0- ,"CUBA",-0- ,-0- ,-0- ,-0- ,-0- ,-0- ,-0- ,-0-',
].join("\n");

beforeEach(() => {
  // The provider caches the downloaded list per module instance; each test
  // needs a cold cache to exercise the fetch path.
  resetOfacCache();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("ofac sdn parsing", () => {
  it("extracts every ETH address with its entity and programme", () => {
    const entries = parseOfacRows(SDN_CSV);
    expect(entries).toHaveLength(4);
    expect(entries[0]).toEqual({
      address: SANCTIONED,
      entity: "LAZARUS GROUP",
      programme: "DPRK3",
    });
    expect(entries.map((e) => e.entity)).toContain("MESRI, Behzad");
    expect(entries.map((e) => e.entity)).toContain("LAZARUS GROUP");
  });

  it("ignores rows without a digital currency address", () => {
    const entries = parseOfacRows(SDN_CSV);
    expect(entries.some((e) => e.entity === "AEROCARIBBEAN AIRLINES")).toBe(false);
  });
});

describe("ofac sanctions provider", () => {
  it("reports a sanctioned address as a third-party report", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(SDN_CSV, { status: 200 })),
    );

    const res = await new OfacSanctionsProvider().screenAddress(SANCTIONED);
    expect(res.status).toBe("success");
    if (res.status !== "success") return;
    expect(res.data).toHaveLength(1);
    expect(res.data[0]?.kind).toBe("third_party_report");
    expect(res.data[0]?.category).toBe("sanctions-list");
    expect(res.data[0]?.providerId).toBe("ofac-sdn");
    expect(res.data[0]?.explanation).toContain("LAZARUS GROUP");
    expect(res.data[0]?.explanation).toContain("DPRK3");
    expect(res.data[0]?.rawReference).toBe("LAZARUS GROUP");
  });

  it("matches case-insensitively", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(SDN_CSV, { status: 200 })),
    );
    const lower = SANCTIONED.toLowerCase() as Address;
    const res = await new OfacSanctionsProvider().screenAddress(lower);
    expect(res.status).toBe("success");
  });

  it("returns no_match for an address that is not listed", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(SDN_CSV, { status: 200 })),
    );
    const res = await new OfacSanctionsProvider().screenAddress(CLEAN);
    expect(res.status).toBe("no_match");
  });

  it("reports unavailable when the list cannot be fetched", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("", { status: 503 })));
    const res = await new OfacSanctionsProvider().screenAddress(SANCTIONED);
    expect(res.status).toBe("unavailable");
    if (res.status !== "unavailable") return;
    expect(res.error).toBe("unknown");
  });
});
