import type { BlockchainDataProvider, RiskSignalProvider } from "@/lib/domain/types";

import { FixtureBlockchainProvider, FixtureRiskProvider } from "./fixtures";
import { BlockscoutProvider } from "./blockscout";
import { BlockscoutLabelsProvider } from "./labels";
import { OfacSanctionsProvider } from "./ofac";

// ponytail: one place decides which providers a run uses. Live sources are
// the default; the fixture set stays wired so the app is still useful when
// an upstream is down (docs/PRODUCT_BRIEF.md: "Keep the app useful with
// demo fixtures even when APIs are unavailable").

export type ProviderSelection = {
  blockchain: BlockchainDataProvider;
  risk: RiskSignalProvider[];
  /** True when the run used the fixture set instead of live sources. */
  demoMode: boolean;
};

export function selectProviders(options?: {
  /** Force the fixture set (demo mode / offline). */
  demo?: boolean;
}): ProviderSelection {
  if (options?.demo) {
    return {
      blockchain: new FixtureBlockchainProvider(),
      risk: [new FixtureRiskProvider()],
      demoMode: true,
    };
  }
  return {
    blockchain: new BlockscoutProvider(),
    risk: [new OfacSanctionsProvider(), new BlockscoutLabelsProvider()],
    demoMode: false,
  };
}

export { FixtureBlockchainProvider, FixtureRiskProvider } from "./fixtures";
export { BlockscoutProvider } from "./blockscout";
export { BlockscoutLabelsProvider } from "./labels";
export { OfacSanctionsProvider } from "./ofac";
