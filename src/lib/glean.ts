import { Glean } from "@gleanwork/api-client";
import * as fs from "fs";
import * as path from "path";
import { addToRegistry } from "./registry";

export const DATASOURCE_NAME = "mylocalfiles";

const REGISTRY_PATH = path.join(process.cwd(), ".indexed-files.json");

export function registryLoad(): string[] {
  try {
    return JSON.parse(fs.readFileSync(REGISTRY_PATH, "utf-8"));
  } catch {
    return [];
  }
}

export function registrySave(paths: string[]) {
  const existing = registryLoad();
  const merged = Array.from(new Set([...existing, ...paths]));
  fs.writeFileSync(REGISTRY_PATH, JSON.stringify(merged, null, 2));
  return merged;
}

export const glean = new Glean({
  apiToken: process.env.GLEAN_API_TOKEN ?? "",
  serverURL: process.env.GLEAN_SERVER_URL ?? "",
});

export const gleanClient = new Glean({
  apiToken: process.env.GLEAN_CLIENT_API_TOKEN ?? "",
  serverURL: process.env.GLEAN_SERVER_URL ?? "",
});

const TEXT_EXTENSIONS = [".txt", ".md", ".html", ".htm", ".csv", ".json", ".xml"];

export async function ensureDatasource() {
  await glean.indexing.datasources.add({
    name: DATASOURCE_NAME,
    displayName: "Local Files",
    datasourceCategory: "PUBLISHED_CONTENT",
    urlRegex: "file://.*",
    isTestDatasource: false,
  });
}

export async function indexFile(filePath: string, docId?: string) {
  const filename = path.basename(filePath);
  const effectiveDocId = docId ?? filePath;
  const fileContent = fs.readFileSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const isText = TEXT_EXTENSIONS.includes(ext);

  const body = isText
    ? { mimeType: "text/plain", textContent: fileContent.toString("utf-8") }
    : { mimeType: "application/octet-stream", binaryContent: fileContent.toString("base64") };

  await glean.indexing.documents.addOrUpdate({
    document: {
      datasource: DATASOURCE_NAME,
      id: effectiveDocId,
      title: filename,
      filename,
      viewURL: `file://${effectiveDocId}`,
      body,
      permissions: { allowAnonymousAccess: true },
    },
  });
  addToRegistry({ docId: effectiveDocId, filename, indexedAt: Date.now() });
  registrySave([effectiveDocId]);
  return { path: effectiveDocId, filename };
}

export async function getFileStatus(filePath: string) {
  return glean.indexing.documents.status({
    datasource: DATASOURCE_NAME,
    objectType: "",
    docId: filePath,
  });
}

export function collectFiles(inputPath: string): string[] {
  const stat = fs.statSync(inputPath);
  if (stat.isFile()) return [inputPath];

  const files: string[] = [];
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir)) {
      const full = path.join(dir, entry);
      const s = fs.statSync(full);
      if (s.isDirectory()) walk(full);
      else files.push(full);
    }
  };
  walk(inputPath);
  return files;
}
