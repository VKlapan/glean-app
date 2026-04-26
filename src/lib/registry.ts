import * as fs from "fs";
import * as path from "path";

const REGISTRY_PATH = path.join(process.cwd(), ".glean-registry.json");

export interface RegistryEntry {
  docId: string;   // шлях, який передається у Glean як id
  filename: string;
  indexedAt: number; // epoch ms
}

function read(): RegistryEntry[] {
  if (!fs.existsSync(REGISTRY_PATH)) return [];
  try {
    return JSON.parse(fs.readFileSync(REGISTRY_PATH, "utf-8"));
  } catch {
    return [];
  }
}

function write(entries: RegistryEntry[]) {
  fs.writeFileSync(REGISTRY_PATH, JSON.stringify(entries, null, 2));
}

export function addToRegistry(entry: RegistryEntry) {
  const entries = read();
  const existing = entries.findIndex((e) => e.docId === entry.docId);
  if (existing >= 0) {
    entries[existing] = entry;
  } else {
    entries.push(entry);
  }
  write(entries);
}

export function getRegistry(): RegistryEntry[] {
  return read();
}
