import { NextRequest, NextResponse } from "next/server";
import { getFileStatus, registryLoad } from "../../../src/lib/glean";

export async function GET(req: NextRequest) {
  try {
    // If no paths specified — return statuses for all registered files
    const { searchParams } = new URL(req.url);
    const queryPaths = searchParams.getAll("path");
    const paths = queryPaths.length ? queryPaths : registryLoad();

    if (!paths.length) {
      return NextResponse.json({ statuses: [] });
    }

    const results = await Promise.allSettled(
      paths.map(async (p) => {
        const status = await getFileStatus(p);
        return { path: p, filename: p.split("/").pop() ?? p, status };
      })
    );

    const statuses = results.map((r) =>
      r.status === "fulfilled"
        ? r.value
        : { path: "unknown", filename: "unknown", status: { indexingStatus: "ERROR" }, error: String((r as PromiseRejectedResult).reason) }
    );

    return NextResponse.json({ statuses });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

