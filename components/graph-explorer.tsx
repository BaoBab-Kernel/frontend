"use client";

import { useState } from "react";

export function GraphExplorer() {
  const [query, setQuery] = useState("MATCH (n) RETURN n LIMIT 10");
  const [result, setResult] = useState<unknown>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function runQuery() {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/backend?path=%2Fgraph%2Fquery", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ query })
      });
      const data: unknown = await response.json();
      if (!response.ok) {
        throw new Error(
          data && typeof data === "object" && "error" in data && typeof data.error === "string"
            ? data.error
            : `Backend request failed: ${response.status}`
        );
      }
      setResult(data);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Graph query failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="grid gap-4">
      <div>
        <p className="font-mono text-sm uppercase text-cyan-200">Backend / graph query</p>
        <h1 className="mt-2 text-3xl font-semibold text-white">Explorateur Neo4j</h1>
      </div>
      <textarea
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        rows={4}
        className="w-full rounded-md border border-white/10 bg-black/40 p-3 font-mono text-sm text-white"
        aria-label="Requête Cypher"
      />
      <div>
        <button
          type="button"
          onClick={runQuery}
          disabled={loading}
          className="rounded-md border border-cyan-300/30 bg-cyan-300/10 px-4 py-2 text-cyan-100 disabled:opacity-50"
        >
          {loading ? "Exécution..." : "Run Cypher"}
        </button>
      </div>
      {error && <pre className="overflow-auto rounded-md bg-red-950/60 p-4 text-sm text-red-100">{error}</pre>}
      {result !== null && (
        <pre className="max-h-[620px] overflow-auto rounded-md border border-white/10 bg-black/40 p-4 font-mono text-xs text-muted-foreground">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </section>
  );
}
