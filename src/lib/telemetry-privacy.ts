const PUBLIC_PATHS = new Set(["/", "/about", "/learn"]);

/** Only these static, query-free URLs may leave the browser as telemetry. */
export function isPublicTelemetryUrl(value: string, origin: string): boolean {
  try {
    const url = new URL(value, origin);
    return url.origin === origin && PUBLIC_PATHS.has(url.pathname) && !url.search && !url.hash;
  } catch {
    return false;
  }
}
