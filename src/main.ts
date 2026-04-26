import { Glean } from "@gleanwork/api-client";
import * as fs from "fs";
import * as path from "path";
import * as os from "os";

const DATASOURCE_NAME = "mylocalfiles";

const glean = new Glean({
  apiToken: process.env.GLEAN_API_TOKEN ?? "",
  serverURL: "https://support-lab-be.glean.com",
});

async function ensureDatasource() {
  await glean.indexing.datasources.add({
    name: DATASOURCE_NAME,
    displayName: "Local Files",
    datasourceCategory: "PUBLISHED_CONTENT",
    // urlRegex потрібен — використовуємо file:// схему
    urlRegex: "file://.*",
    isTestDatasource: true, // поки тестуємо — не впливає на ранжування
  });
  console.log("Datasource ready:", DATASOURCE_NAME);
}

async function indexLocalFile(filePath: string) {
  const filename = path.basename(filePath);
  const fileContent = fs.readFileSync(filePath);
  const ext = path.extname(filePath).toLowerCase();

  const textExtensions = [".txt", ".md", ".html", ".htm", ".csv", ".json", ".xml"];
  const isText = textExtensions.includes(ext);

  const body = isText
    ? { mimeType: "text/plain", textContent: fileContent.toString("utf-8") }
    : { mimeType: "application/octet-stream", binaryContent: fileContent.toString("base64") };

  const result = await glean.indexing.documents.addOrUpdate({
    document: {
      datasource: DATASOURCE_NAME,
      id: filePath,
      title: filename,
      filename: filename,
      viewURL: `file://${filePath}`,
      body,
      permissions: {
        allowAnonymousAccess: true, // доступно всім користувачам Glean
      },
    },
  });

  console.log("Indexed:", filename, result);
}

// Вкажіть шлях до файла на десктопі
const desktopFile = path.join(os.homedir(), "Desktop", "paul_graham_essay.txt");

async function checkDocumentStatus(filePath: string) {
  const status = await glean.indexing.documents.status({
    datasource: DATASOURCE_NAME,
    objectType: "",
    docId: filePath,
  });
  console.log("Document status:", JSON.stringify(status, null, 2));
}

ensureDatasource()
  .then(() => indexLocalFile(desktopFile))
  .then(() => checkDocumentStatus(desktopFile));