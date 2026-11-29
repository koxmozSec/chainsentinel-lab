import { describe, expect, it } from "vitest";
import { isPublicTelemetryUrl } from "@/lib/telemetry-privacy";

const origin = "https://example.com";
describe("telemetry privacy", () => {
  it.each(["/", "/about", "/learn", "https://example.com/about"])(
    "allows public page %s", (url) => expect(isPublicTelemetryUrl(url, origin)).toBe(true),
  );
  it.each([
    "/investigate/0x098B716B8Aaf21512996dC57EB0615e2383E2f96",
    "/investigate/0x" + "a".repeat(64), "/saved", "/?demo=1", "/about#private",
    "https://other.example/about", "http://[",
  ])("blocks private or invalid page %s", (url) => {
    expect(isPublicTelemetryUrl(url, origin)).toBe(false);
  });
});
