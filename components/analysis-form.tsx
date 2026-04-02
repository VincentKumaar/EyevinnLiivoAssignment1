"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

const STARTER_INPUTS = [
  "Webvan",
  "Quibi",
  "https://en.wikipedia.org/wiki/Beepi"
];

export function AnalysisForm(): React.JSX.Element {
  const router = useRouter();
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();

    if (!input.trim()) {
      setError("Enter a company name or URL.");
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ input })
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error ?? "Could not generate analysis.");
      }

      const payload = (await response.json()) as { id: string };
      router.push(`/analysis/${payload.id}`);
      router.refresh();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Request failed.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="card panel" style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
      <h2>Generate Post-Mortem Draft</h2>
      <p className="muted">Enter a company name or paste a source URL. You will get a structured first draft in under a minute.</p>
      <textarea
        name="target"
        value={input}
        onChange={(event) => setInput(event.target.value)}
        placeholder="Example: Quibi or https://en.wikipedia.org/wiki/Quibi"
      />
      <div style={{ display: "flex", gap: "0.55rem", flexWrap: "wrap" }}>
        <button type="submit" disabled={isLoading}>
          {isLoading ? "Generating..." : "Generate Analysis"}
        </button>
        {STARTER_INPUTS.map((sample) => (
          <button
            key={sample}
            type="button"
            className="ghost-button"
            onClick={() => setInput(sample)}
            disabled={isLoading}
          >
            Use {sample}
          </button>
        ))}
      </div>
      {error ? <p className="error">{error}</p> : null}
    </form>
  );
}
