import { NextRequest, NextResponse } from "next/server";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("mode") ?? "files"; // "files" | "folder"

  try {
    let script: string;

    if (mode === "folder") {
      script = `osascript -e 'POSIX path of (choose folder with prompt "Select a folder to index")'`;
    } else {
      script = `osascript -e 'set theFiles to (choose file with prompt "Select files to index" with multiple selections allowed)
set thePaths to {}
repeat with aFile in theFiles
  set end of thePaths to POSIX path of aFile
end repeat
set AppleScript'\''s text item delimiters to "\\n"
thePaths as string'`;
    }

    const { stdout } = await execAsync(script);
    const paths = stdout
      .trim()
      .split("\n")
      .map((p) => p.trim())
      .filter(Boolean);

    return NextResponse.json({ paths });
  } catch (err: unknown) {
    // User cancelled the dialog — osascript exits with error
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes("User canceled")) {
      return NextResponse.json({ paths: [] });
    }
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
