"use client";

import { Analytics } from "@vercel/analytics/next";
import { isPublicTelemetryUrl } from "@/lib/telemetry-privacy";

export function PrivateAnalytics() {
  return (
    <Analytics
      beforeSend={(event) =>
        isPublicTelemetryUrl(event.url, window.location.origin) ? event : null
      }
    />
  );
}
