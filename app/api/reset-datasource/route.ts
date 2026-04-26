import { NextResponse } from "next/server";
import { ensureDatasource } from "../../../src/lib/glean";

export async function POST() {
  try {
    await ensureDatasource();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
