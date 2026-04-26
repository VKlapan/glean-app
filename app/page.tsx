"use client";

import { useState, useRef } from "react";

const basename = (p: string) => p.replace(/\\/g, "/").split("/").pop() ?? p;

interface IndexResult {
  path: string;
  filename: string;
}
interface FailedResult {
  error: string;
}

export default function IndexPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [indexed, setIndexed] = useState<IndexResult[]>([]);
  const [failed, setFailed] = useState<FailedResult[]>([]);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dirInputRef = useRef<HTMLInputElement>(null);

  const addFiles = (incoming: FileList | null) => {
    if (!incoming) return;
    const arr = Array.from(incoming);
    setFiles((prev) => {
      const existingNames = new Set(prev.map((f) => f.name + f.size));
      return [...prev, ...arr.filter((f) => !existingNames.has(f.name + f.size))];
    });
  };

  const removeFile = (idx: number) => setFiles((prev) => prev.filter((_, i) => i !== idx));

  const openModal = () => {
    setFiles([]);
    setError("");
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    if (!files.length) return;
    setLoading(true);
    setError("");
    setIndexed([]);
    setFailed([]);
    try {
      const formData = new FormData();
      files.forEach((f) => formData.append("files", f, f.name));

      const res = await fetch("/api/index-files", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Unknown error");

      setIndexed(data.indexed ?? []);
      setFailed(data.failed ?? []);

      const existing: string[] = JSON.parse(localStorage.getItem("indexedPaths") ?? "[]");
      const merged = Array.from(new Set([...existing, ...(data.indexed ?? []).map((d: IndexResult) => d.filename)]));
      localStorage.setItem("indexedPaths", JSON.stringify(merged));

      setFiles([]);
      setModalOpen(false);
    } catch (err) {
      setError(String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <h1>Index Files</h1>

      <div className="toolbar">
        <p style={{ color: "#666", fontSize: 14 }}>
          Add local files or directories to Glean search index.
        </p>
        <button className="btn-primary" onClick={openModal}>
          + Add Files
        </button>
      </div>

      {(indexed.length > 0 || failed.length > 0) && (
        <>
          <h2>Last indexing results</h2>
          <ul className="result-list">
            {indexed.map((f) => (
              <li key={f.path} className="result-item">
                <div style={{ flex: 1, overflow: "hidden" }}>
                  <div className="filename">{f.filename}</div>
                </div>
                <span className="badge badge-success">Indexed</span>
              </li>
            ))}
            {failed.map((f, i) => (
              <li key={i} className="result-item">
                <div style={{ flex: 1 }}>
                  <div className="filename">Error</div>
                  <div className="filepath">{f.error}</div>
                </div>
                <span className="badge badge-error">Failed</span>
              </li>
            ))}
          </ul>
        </>
      )}

      {modalOpen && (
        <div className="overlay" onClick={() => setModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-title">Add Files to Index</div>

            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => fileInputRef.current?.click()}>
                Select Files
              </button>
              <button className="btn-secondary" onClick={() => dirInputRef.current?.click()}>
                Select Folder
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              style={{ display: "none" }}
              onChange={(e) => addFiles(e.target.files)}
            />
            <input
              ref={dirInputRef}
              type="file"
              // @ts-ignore
              webkitdirectory="true"
              multiple
              style={{ display: "none" }}
              onChange={(e) => addFiles(e.target.files)}
            />

            {files.length > 0 ? (
              <ul className="path-list">
                {files.map((f, i) => (
                  <li key={i}>
                    <span className="path-text" title={f.name}>{f.name}</span>
                    <button className="remove-btn" onClick={() => removeFile(i)}>×</button>
                  </li>
                ))}
              </ul>
            ) : (
              <p style={{ color: "#888", fontSize: 13, marginBottom: 20 }}>
                No files selected yet.
              </p>
            )}

            {error && <div className="error-msg">{error}</div>}

            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setModalOpen(false)}>
                Cancel
              </button>
              <button
                className="btn-primary"
                disabled={files.length === 0 || loading}
                onClick={handleSubmit}
              >
                {loading ? "Indexing…" : `Index ${files.length} file${files.length !== 1 ? "s" : ""}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}


interface IndexResult {
  path: string;
  filename: string;
}
interface FailedResult {
  error: string;
}
