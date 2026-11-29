"use client";

import { SpeedInsights } from "@vercel/speed-insights/next";
import { isPublicTelemetryUrl } from "@/lib/telemetry-privacy";

// Investigations contain wallet addresses or transaction hashes in the URL.
// Only collect the explicitly public, static pages without query strings.
export function PrivateSpeedInsights() {
  return (
    <SpeedInsights
      beforeSend={(event) =>
        isPublicTelemetryUrl(event.url, window.location.origin) ? event : null
      }
    />
  );
}
