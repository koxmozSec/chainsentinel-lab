"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";

import { validateInput, subjectTypeLabel } from "@/lib/validation";
import { demoAddress } from "@/data/fixtures";

export function SearchForm() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [raw, setRaw] = useState("");
  const [error, setError] = useState<string | null>(null);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const result = validateInput(raw);
    if (!result.ok) {
      setError(result.reason);
      return;
    }
    setError(null);
    router.push(`/investigate/${result.value}`);
  }

  function onDemo() {
    const demo = demoAddress();
    setRaw(demo);
    setError(null);
    router.push(`/investigate/${demo}?demo=1`);
  }

  function onClear() {
    setRaw("");
    setError(null);
    inputRef.current?.focus();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" aria-label="New investigation">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <label
          htmlFor="subject"
          className="text-xs uppercase tracking-[0.1em] text-text-primary font-medium"
        >
          Ethereum address or transaction hash
        </label>
        <span className="text-[11px] uppercase tracking-wider text-text-secondary">
          Target // EIP-55 or 32-byte hash
        </span>
      </div>

      <div className="flex flex-col lg:flex-row gap-2.5">
        <div className="relative flex-1 flex items-center">
          <input
            ref={inputRef}
            id="subject"
            name="subject"
            type="text"
            inputMode="text"
            autoComplete="off"
            spellCheck={false}
            placeholder="0x… address (40 hex) or 0x… transaction hash (64 hex)"
            value={raw}
            onChange={(e) => {
              setRaw(e.target.value);
              if (error) setError(null);
            }}
            className={`w-full px-3.5 py-2.5 mono text-sm bg-canvas border rounded-sm text-text-primary placeholder:text-text-muted transition-colors focus-visible:outline-none ${
              error
                ? "border-high-risk pr-16"
                : "border-border-strong focus-visible:border-accent pr-16"
            }`}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "subject-error" : "subject-hint"}
            required
          />
          {raw.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              aria-label="Clear input"
              className="absolute right-2 px-2 py-1 text-[11px] uppercase tracking-wider text-text-secondary hover:text-text-primary border border-border bg-surface rounded-sm cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
        <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
          <button type="submit" className="btn-primary">
            Investigate
          </button>
          <button type="button" onClick={onDemo} className="btn-secondary">
            Try demo case
          </button>
        </div>
      </div>

      {error && (
        <p
          id="subject-error"
          role="alert"
          className="text-sm text-high-risk bg-high-risk/10 border border-high-risk/40 border-l-2 border-l-high-risk px-3 py-2 rounded-sm"
        >
          {error}
        </p>
      )}

      <div
        id="subject-hint"
        className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1 text-xs text-text-secondary"
      >
        <p>
          Read-only. No wallet connection, no signing. Subjects are validated
          locally before any request.
        </p>
        <p className="md:text-right">
          Tip: any input the local fixture does not match returns{" "}
          <span className="text-text-primary">No signal found in sources checked</span>{" "}
          (subject kind: {subjectTypeLabel("address")}).
        </p>
      </div>
    </form>
  );
}
