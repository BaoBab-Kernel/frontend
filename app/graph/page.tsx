"use client";

import { useState } from "react";

export default function GraphExplorer() {
  const [query, setQuery] = useState("MATCH (n) RETURN n LIMIT 10");
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function runQuery() {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/test-graph", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ query })
      });

      const data = await response.json();
      setResult(data);
    } catch (e) {
      setError(String(e));
    }

    setLoading(false);
  }

  return (
    <div style={{ padding: 20 }}>
      <h1>Explorateur Neo4j</h1>

      <textarea
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        rows={4}
        style={{ width: "100%", marginBottom: 10 }}
      />

      <button onClick={runQuery} disabled={loading}>
        {loading ? "Exécution..." : "Run Cypher"}
      </button>

      {error && (
        <pre style={{ marginTop: 20, background: "#330000", padding: 20 }}>
          Erreur : {error}
        </pre>
      )}

      {result && (
        <pre style={{ marginTop: 20, background: "#111", padding: 20 }}>
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </div>
  );
}
