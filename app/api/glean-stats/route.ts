import { NextResponse } from "next/server";
import { glean, DATASOURCE_NAME } from "../../../src/lib/glean";
import { getRegistry } from "../../../src/lib/registry";

export async function GET() {
  try {
    // 1. Total document count — straight from Glean server
    const countRes = await glean.indexing.documents.count({
      datasource: DATASOURCE_NAME,
    });

    // 2. Datasource config — straight from Glean server
    const datasourceConfig = await glean.indexing.datasources.retrieveConfig({
      datasource: DATASOURCE_NAME,
    });

    // 3. Per-document debug info — raw fetch (SDK schema validation fails on extra fields like lifeCycleEvents)
    const registry = getRegistry();
    let documentStatuses: unknown[] = [];

    if (registry.length > 0) {
      const serverURL = process.env.GLEAN_SERVER_URL ?? "";
      const token = process.env.GLEAN_API_TOKEN ?? "";
      const debugRes = await fetch(
        `${serverURL}/api/index/v1/debug/${DATASOURCE_NAME}/documents`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            debugDocuments: registry.map((e) => ({ docId: e.docId, objectType: "" })),
          }),
        }
      );
      const debugJson = await debugRes.json();
      documentStatuses = debugJson.documentStatuses ?? [];
    }

    return NextResponse.json({
      datasource: {
        name: datasourceConfig.name,
        displayName: datasourceConfig.displayName,
        datasourceCategory: datasourceConfig.datasourceCategory,
        isTestDatasource: datasourceConfig.isTestDatasource,
        urlRegex: datasourceConfig.urlRegex,
      },
      documentCount: countRes.documentCount ?? 0,
      documentStatuses,
    });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
