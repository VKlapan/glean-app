"use client";

import { useState, useEffect, useCallback } from "react";

interface DocumentStatus {
  docId?: string;
  objectType?: string;
  debugInfo?: {
    status?: {
      uploadStatus?: string;
      lastUploadedAt?: string;
      indexingStatus?: string;
      lastIndexedAt?: string;
      permissionIdentityStatus?: string;
    };
    uploadedPermissions?: {
      allowAnonymousAccess?: boolean;
    };
  };
}

interface GleanStats {
  datasource: {
    name: string;
    displayName?: string;
    datasourceCategory?: string;
    isTestDatasource?: boolean;
    urlRegex?: string;
  };
  documentCount: number;
  documentStatuses: DocumentStatus[];
}

const badge = (val: string | undefined, ok: string) => {
  if (!val) return <span className="badge badge-unknown">—</span>;
  const cls =
    val === ok
      ? "badge-success"
      : val.includes("NOT") || val === "STATUS_UNKNOWN"
      ? "badge-error"
      : "badge-processing";
  return <span className={`badge ${cls}`}>{val}</span>;
};

export default function GleanStatsPage() {
  const [data, setData] = useState<GleanStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/glean-stats");
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Unknown error");
      setData(json);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return (
    <>
      <h1>Glean Server Statistics</h1>
      <div className="toolbar">
        <p style={{ color: "#666", fontSize: 14 }}>Live data from Glean API</p>
        <button className="btn-secondary" disabled={loading} onClick={fetchStats}>
          {loading ? "Loading…" : "Refresh"}
        </button>
      </div>

      {error && <div className="error-msg">{error}</div>}

      {data && (
        <>
          {/* Datasource info */}
          <section style={{ marginBottom: 32 }}>
            <h2 style={{ fontSize: 18, marginBottom: 12 }}>Datasource</h2>
            <table className="files-table">
              <tbody>
                <tr>
                  <td style={{ fontWeight: 600, width: 200 }}>Name</td>
                  <td className="mono">{data.datasource.name}</td>
                </tr>
                <tr>
                  <td style={{ fontWeight: 600 }}>Display Name</td>
                  <td>{data.datasource.displayName ?? "—"}</td>
                </tr>
                <tr>
                  <td style={{ fontWeight: 600 }}>Category</td>
                  <td>{data.datasource.datasourceCategory ?? "—"}</td>
                </tr>
                <tr>
                  <td style={{ fontWeight: 600 }}>Test Datasource</td>
                  <td>{data.datasource.isTestDatasource ? "Yes" : "No"}</td>
                </tr>
                <tr>
                  <td style={{ fontWeight: 600 }}>URL Regex</td>
                  <td className="mono">{data.datasource.urlRegex ?? "—"}</td>
                </tr>
                <tr>
                  <td style={{ fontWeight: 600 }}>Total Documents</td>
                  <td>
                    <strong style={{ fontSize: 20 }}>{data.documentCount}</strong>
                  </td>
                </tr>
              </tbody>
            </table>
          </section>

          {/* Per-document debug info */}
          <section>
            <h2 style={{ fontSize: 18, marginBottom: 12 }}>
              Document Debug Info ({data.documentStatuses.length})
            </h2>
            {data.documentStatuses.length === 0 ? (
              <div className="empty-state">
                <p>No documents to show debug info for.</p>
              </div>
            ) : (
              <table className="files-table">
                <thead>
                  <tr>
                    <th>Doc ID</th>
                    <th>Upload Status</th>
                    <th>Last Uploaded</th>
                    <th>Indexing Status</th>
                    <th>Last Indexed</th>
                    <th>Permission Status</th>
                    <th>Anonymous Access</th>
                  </tr>
                </thead>
                <tbody>
                  {data.documentStatuses.map((doc, i) => {
                    const s = doc.debugInfo?.status;
                    const perms = doc.debugInfo?.uploadedPermissions;
                    return (
                      <tr key={doc.docId ?? i}>
                        <td className="mono" style={{ maxWidth: 300, wordBreak: "break-all" }}>
                          {doc.docId ?? "—"}
                        </td>
                        <td>{badge(s?.uploadStatus, "UPLOADED")}</td>
                        <td style={{ fontSize: 13, color: "#555" }}>
                          {s?.lastUploadedAt
                            ? new Date(s.lastUploadedAt).toLocaleString()
                            : "—"}
                        </td>
                        <td>{badge(s?.indexingStatus, "INDEXED")}</td>
                        <td style={{ fontSize: 13, color: "#555" }}>
                          {s?.lastIndexedAt
                            ? new Date(s.lastIndexedAt).toLocaleString()
                            : "—"}
                        </td>
                        <td>{badge(s?.permissionIdentityStatus, "UPLOADED")}</td>
                        <td>
                          {perms?.allowAnonymousAccess === true ? (
                            <span className="badge badge-success">Yes</span>
                          ) : perms?.allowAnonymousAccess === false ? (
                            <span className="badge badge-error">No</span>
                          ) : (
                            <span className="badge badge-unknown">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </section>
        </>
      )}

      {!data && !loading && !error && (
        <div className="empty-state">
          <p>No data yet.</p>
        </div>
      )}
    </>
  );
}
