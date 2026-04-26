import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { query, pageSize = 10, scope } = await req.json();

    if (!query || typeof query !== "string" || query.trim() === "") {
      return NextResponse.json({ error: "Query is required" }, { status: 400 });
    }

    const serverURL = process.env.GLEAN_SERVER_URL ?? "";
    const clientToken = process.env.GLEAN_CLIENT_API_TOKEN ?? "";

    const body: Record<string, unknown> = {
      query: query.trim(),
      pageSize,
      requestOptions: {
        facetBucketSize: 10,
        responseHints: ["RESULTS"],
        ...(scope === "mylocalfiles" ? { datasourceFilter: "mylocalfiles" } : {}),
      },
      ...(scope === "mylocalfiles" ? { resultTabIds: ["mylocalfiles"] } : {}),
    };

    // --- SDK-варіант ---
    const { gleanClient } = await import("../../../../src/lib/glean");
    let response;
    try {
      response = await gleanClient.client.search.query({
        query: query.trim(),
        pageSize,
        resultTabIds: scope === "mylocalfiles" ? ["mylocalfiles"] : undefined,
        requestOptions: scope === "mylocalfiles"
          ? { datasourceFilter: "mylocalfiles", facetBucketSize: 10, responseHints: ["RESULTS"] }
          : { facetBucketSize: 10, responseHints: ["RESULTS"] },
      });
      console.log("SEARCH SDK RAW:", JSON.stringify(response, null, 2));
    } catch (err) {
      console.log("SEARCH SDK ERROR RAW:", err && typeof err === "object" && "raw" in err ? JSON.stringify(err.raw, null, 2) : String(err));
      throw err;
    }

    const results = (response.results ?? []).map((r) => ({
      title: r.title ?? r.document?.title ?? "Untitled",
      url: r.url,
      datasource: r.document?.datasource ?? null,
      docId: r.document?.id ?? null,
      snippets: (r.snippets ?? []).map((s) => s.snippet ?? ""),
    }));

    return NextResponse.json({
      query: query.trim(),
      totalResults: results.length,
      hasMore: response.hasMoreResults ?? false,
      backendTimeMillis: response.backendTimeMillis ?? null,
      results,
    });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
