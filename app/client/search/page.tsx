"use client";

import { useState, useRef } from "react";

interface SearchResultItem {
  title: string;
  url: string;
  datasource: string | null;
  docId: string | null;
  snippets: string[];
}

interface SearchResponse {
  query: string;
  totalResults: number;
  hasMore: boolean;
  backendTimeMillis: number | null;
  results: SearchResultItem[];
}

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState<"all" | "mylocalfiles">("all");
  const [data, setData] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setError("");
    setData(null);
    try {
      const res = await fetch("/api/client/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, pageSize: 20, scope }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Unknown error");
      setData(json);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h1>Search</h1>

      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <button
          type="button"
          onClick={() => setScope("all")}
          className={scope === "all" ? "btn-primary" : "btn-secondary"}
          style={{ fontSize: 13, padding: "6px 14px" }}
        >
          All of Glean
        </button>
        <button
          type="button"
          onClick={() => setScope("mylocalfiles")}
          className={scope === "mylocalfiles" ? "btn-primary" : "btn-secondary"}
          style={{ fontSize: 13, padding: "6px 14px" }}
        >
          My Indexed Files only
        </button>
      </div>

      <form onSubmit={handleSearch} style={{ display: "flex", gap: 8, marginBottom: 24 }}>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Enter search query…"
          style={{
            flex: 1,
            padding: "10px 14px",
            fontSize: 15,
            border: "1px solid #d1d5db",
            borderRadius: 8,
            outline: "none",
          }}
          autoFocus
        />
        <button className="btn-primary" type="submit" disabled={loading || !query.trim()}>
          {loading ? "Searching…" : "Search"}
        </button>
      </form>

      {error && <div className="error-msg">{error}</div>}

      {data && (
        <>
          <div style={{ marginBottom: 16, color: "#555", fontSize: 13 }}>
            {data.totalResults === 0 && !data.hasMore
              ? <>No results for <strong>"{data.query}"</strong></>
              : <>{data.totalResults} result{data.totalResults !== 1 ? "s" : ""} for{" "}
                <strong>"{data.query}"</strong>
                {data.backendTimeMillis != null && (
                  <span style={{ marginLeft: 8 }}>({data.backendTimeMillis} ms)</span>
                )}
                {data.hasMore && <span style={{ marginLeft: 8 }}>— more available</span>}
              </>
            }
          </div>

          {data.results.length === 0 ? (
            <div className="empty-state">
              <p>No results found.</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {data.results.map((r, i) => (
                <div
                  key={i}
                  style={{
                    border: "1px solid #e5e7eb",
                    borderRadius: 10,
                    padding: "14px 18px",
                    background: "#fff",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                    <a
                      href={r.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ fontSize: 16, fontWeight: 600, color: "#1a56db", textDecoration: "none" }}
                    >
                      {r.title}
                    </a>
                    {r.datasource && (
                      <span className="badge badge-processing" style={{ flexShrink: 0 }}>
                        {r.datasource}
                      </span>
                    )}
                  </div>

                  <div style={{ fontSize: 12, color: "#6b7280", marginTop: 4, display: "flex", gap: 16 }}>
                    {r.docId && (
                      <span className="mono" style={{ fontSize: 11 }}>
                        {r.docId}
                      </span>
                    )}
                  </div>

                  {r.snippets.length > 0 && (
                    <div style={{ marginTop: 8, fontSize: 14, color: "#374151", lineHeight: 1.6 }}>
                      {r.snippets.map((s, j) => (
                        <p key={j} style={{ margin: 0 }} dangerouslySetInnerHTML={{ __html: s }} />
                      ))}
                    </div>
                  )}

                  <div style={{ marginTop: 6, fontSize: 12, color: "#9ca3af" }}>
                    <a href={r.url} target="_blank" rel="noopener noreferrer" style={{ color: "#9ca3af" }}>
                      {r.url}
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}
