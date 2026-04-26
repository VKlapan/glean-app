"use client";

import { useState, useEffect, useCallback } from "react";

interface Document {
  docId: string;
  filename: string;
  indexedAt: number;
  indexingStatus: string;
}

const STATUS_LABELS: Record<string, string> = {
  SUCCEEDED: "Indexed",
  PROCESSING: "Processing",
  FAILED: "Failed",
  ERROR: "Error",
  UNKNOWN: "Unknown",
};

const STATUS_BADGES: Record<string, string> = {
  SUCCEEDED: "badge-success",
  PROCESSING: "badge-processing",
  FAILED: "badge-error",
  ERROR: "badge-error",
  UNKNOWN: "badge-unknown",
};

export default function StatusPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchDocuments = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/documents");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Unknown error");
      setDocuments(data.documents ?? []);
    } catch (err) {
      setError(String(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  return (
    <>
      <h1>Indexed Files</h1>
      <div className="toolbar">
        <p style={{ color: "#666", fontSize: 14 }}>
          {documents.length} file{documents.length !== 1 ? "s" : ""} in index
        </p>
        <button className="btn-secondary" disabled={loading} onClick={fetchDocuments}>
          {loading ? "Refreshing…" : "Refresh"}
        </button>
      </div>
      {error && <div className="error-msg">{error}</div>}
      {!loading && documents.length === 0 ? (
        <div className="empty-state">
          <p>No files indexed yet.</p>
          <p style={{ marginTop: 8, fontSize: 13 }}>Go to the Index Files page to add files.</p>
        </div>
      ) : (
        <table className="files-table">
          <thead>
            <tr>
              <th>File</th>
              <th>Path</th>
              <th>Status</th>
              <th>Indexed At</th>
            </tr>
          </thead>
          <tbody>
            {documents.map((doc) => {
              const statusKey = doc.indexingStatus ?? "UNKNOWN";
              return (
                <tr key={doc.docId}>
                  <td style={{ fontWeight: 500 }}>{doc.filename}</td>
                  <td className="mono">{doc.docId}</td>
                  <td>
                    <span className={`badge ${STATUS_BADGES[statusKey] ?? "badge-unknown"}`}>
                      {STATUS_LABELS[statusKey] ?? statusKey}
                    </span>
                  </td>
                  <td style={{ fontSize: 13, color: "#555" }}>
                    {new Date(doc.indexedAt).toLocaleString()}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </>
  );
}
