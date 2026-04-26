import { NextResponse } from "next/server";
import { getRegistry } from "../../../src/lib/registry";
import { getFileStatus } from "../../../src/lib/glean";

export async function GET() {
  try {
    const entries = getRegistry();

    const withStatus = await Promise.all(
      entries.map(async (entry) => {
        try {
          const status = await getFileStatus(entry.docId);
          return { ...entry, indexingStatus: (status as any)?.indexingStatus ?? "UNKNOWN" };
        } catch {
          return { ...entry, indexingStatus: "ERROR" };
        }
      })
    );

    return NextResponse.json({ documents: withStatus });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
