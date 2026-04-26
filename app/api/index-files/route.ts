import { NextRequest, NextResponse } from "next/server";
import { ensureDatasource, indexFile } from "../../../src/lib/glean";
import * as fs from "fs";
import * as path from "path";
import * as os from "os";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const files = formData.getAll("files") as File[];

    if (!files.length) {
      return NextResponse.json({ error: "No files provided" }, { status: 400 });
    }

    // Save uploaded files to a temp directory
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "glean-upload-"));
    const tmpPaths: string[] = [];

    for (const file of files) {
      const buffer = Buffer.from(await file.arrayBuffer());
      // Preserve relative folder structure (webkitRelativePath comes as name for multipart)
      const safeName = file.name.replace(/[^a-zA-Z0-9._\-\/]/g, "_");
      const destPath = path.join(tmpDir, safeName);
      fs.mkdirSync(path.dirname(destPath), { recursive: true });
      fs.writeFileSync(destPath, buffer);
      tmpPaths.push(destPath);
    }

    await ensureDatasource();

    const results = await Promise.allSettled(
      tmpPaths.map((tmpPath, i) => {
        const originalName = files[i]?.name ?? `file-${i}`;
        return indexFile(tmpPath, `upload://${originalName}`);
      })
    );

    // Cleanup temp files
    fs.rmSync(tmpDir, { recursive: true, force: true });

    const indexed = results
      .filter((r): r is PromiseFulfilledResult<{ path: string; filename: string }> => r.status === "fulfilled")
      .map((r) => r.value);

    const failed = results
      .filter((r): r is PromiseRejectedResult => r.status === "rejected")
      .map((r) => ({ error: String(r.reason) }));

    return NextResponse.json({ indexed, failed });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
