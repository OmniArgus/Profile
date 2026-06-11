import { NextResponse } from "next/server";
import { getBySession } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get("session_id");
  if (!sessionId) {
    return NextResponse.json({ error: "missing session_id" }, { status: 400 });
  }
  try {
    const row = await getBySession(sessionId);
    if (!row) return NextResponse.json({ status: "UNKNOWN", reason: null });
    return NextResponse.json({ status: row.status, reason: row.reason });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
