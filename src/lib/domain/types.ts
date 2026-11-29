// Domain types — derived verbatim from docs/ARCHITECTURE_SPEC.md §5.
// Single source of truth for the app.

import type { Address, Hash } from "viem";

export type NetworkId = "ethereum-mainnet";

export const NETWORKS: readonly NetworkId[] = ["ethereum-mainnet"];

export type SubjectType = "address" | "transaction";

export type EvidenceKind =
  | "onchain_fact"
  | "third_party_report"
  | "third_party_model"
  | "analyst_note";

export type CoverageStatus =
  | "complete"
  | "partial"
  | "unavailable"
  | "not_configured"
  | "insufficient_data";

export type ProviderError =
  | "timeout"
  | "rate_limited"
  | "unauthorized"
  | "not_found"
  | "unsupported"
  | "malformed_response"
  | "unknown";

export type Evidence = {
  id: string;
  kind: EvidenceKind;
  providerId?: string;
  observedAt: string;
  explanation: string;
  sourceUrl?: string;
  providerSeverity?: string;
  confidence?: number;
  providerModelVersion?: string;
  rawReference?: string;
};

export type RiskSignal = Evidence & {
  kind: "third_party_report" | "third_party_model";
  category: string;
};

export type TokenTransfer = {
  tokenAddress: Address;
  symbol?: string;
  amountRaw: string;
  decimals?: number;
  from: Address;
  to: Address;
};

export type ChainTransaction = {
  hash: Hash;
  blockNumber?: string;
  timestamp?: string;
  from: Address;
  to?: Address;
  valueWei?: string;
  tokenTransfers?: TokenTransfer[];
  status?: "success" | "failed" | "unknown";
  explorerUrl?: string;
  evidence: Evidence;
};

export type ProviderCoverage = {
  providerId: string;
  status: CoverageStatus;
  checkedAt?: string;
  message?: string;
  sourcesChecked?: string[];
};

/**
 * Metadata the chain source holds about the address itself (label, account
 * kind, scam flag, balance). Kept apart from the transaction list because it
 * comes from a different endpoint and a different provider surface.
 */
export type SubjectProfile = {
  providerId: string;
  label?: string;
  accountKind?: "eoa" | "contract";
  isScam?: boolean;
  tags?: string[];
  balanceWei?: string;
  exchangeRate?: number;
  observedAt: string;
  sourceUrl?: string;
};

export type Investigation = {
  schemaVersion: 1;
  id: string;
  network: NetworkId;
  subjectType: SubjectType;
  subject: string;
  queriedAt: string;
  createdAt: string;
  updatedAt: string;
  providerCoverage: ProviderCoverage[];
  transactions: ChainTransaction[];
  signals: RiskSignal[];
  notes: string;
  conclusion?: string;
  /** Metadata about the address itself, when the chain source exposes it. */
  subjectProfile?: SubjectProfile;
  /** True when the run used local fixtures instead of live sources. */
  demoMode?: boolean;
};

export type ProviderResult<T> =
  | {
      status: "success";
      data: T;
      checkedAt: string;
      sourceId: string;
    }
  | { status: "no_match"; checkedAt: string; sourceId: string }
  | {
      status: "unavailable" | "not_configured" | "insufficient_data";
      checkedAt?: string;
      sourceId: string;
      error?: ProviderError;
      message?: string;
    };

export interface BlockchainDataProvider {
  id: string;
  getAddressActivity(
    address: Address,
    cursor?: string,
  ): Promise<ProviderResult<ChainTransaction[]>>;
  getTransaction(hash: Hash): Promise<ProviderResult<ChainTransaction>>;
  /** Optional: metadata about the address itself (label, kind, balance). */
  getSubjectProfile?(
    address: Address,
  ): Promise<ProviderResult<SubjectProfile>>;
}

export interface RiskSignalProvider {
  id: string;
  screenAddress(address: Address): Promise<ProviderResult<RiskSignal[]>>;
  healthCheck(): Promise<{ ok: boolean; checkedAt: string }>;
}

/** Provider ids that answer chain questions. */
export const CHAIN_PROVIDER_IDS: readonly string[] = [
  "blockscout",
  "fixture-blockchain",
];

/** Provider ids that answer risk questions. */
export const RISK_PROVIDER_IDS: readonly string[] = [
  "ofac-sdn",
  "blockscout-labels",
  "community-abuse-reports",
];

export function isChainProvider(id: string): boolean {
  return CHAIN_PROVIDER_IDS.includes(id);
}

export function isRiskProvider(id: string): boolean {
  return RISK_PROVIDER_IDS.includes(id);
}

export function isAddress(value: string): value is Address {
  return /^0x[a-fA-F0-9]{40}$/.test(value);
}

export function isHash(value: string): value is Hash {
  return /^0x[a-fA-F0-9]{64}$/.test(value);
}

export function detectSubjectType(
  raw: string,
): { ok: true; type: SubjectType; value: Address | Hash } | { ok: false } {
  const v = raw.trim();
  if (isHash(v)) return { ok: true, type: "transaction", value: v };
  if (isAddress(v)) return { ok: true, type: "address", value: v };
  return { ok: false };
}