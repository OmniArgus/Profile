import { NextResponse } from "next/server";
import crypto from "crypto";
import { ensureSchema, createContact, attachSession } from "@/lib/db";
import { createSession } from "@/lib/didit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const name = String(body.name || "").trim();
  const method = String(body.contactMethod || "").trim();
  const value = String(body.contactValue || "").trim();
  const message = String(body.message || "").trim();

  if (!name || !value || !message) {
    return NextResponse.json(
      { error: "Name, contact, and message are required." },
      { status: 400 }
    );
  }
  if (name.length > 120 || value.length > 200 || message.length > 2000) {
    return NextResponse.json({ error: "One of the fields is too long." }, {
      status: 400,
    });
  }

  try {
    await ensureSchema();
  } catch (e) {
    return NextResponse.json(
      { error: "Storage is not configured. " + e.message },
      { status: 500 }
    );
  }

  const id = crypto.randomUUID();
  await createContact({ id, name, method: method || "unspecified", value, message });

  const base =
    process.env.NEXT_PUBLIC_BASE_URL || new URL(request.url).origin;

  let session;
  try {
    session = await createSession({
      vendorData: id,
      callback: `${base}/callback`,
    });
  } catch (e) {
    return NextResponse.json(
      { error: "Could not start verification. " + e.message },
      { status: 502 }
    );
  }

  await attachSession(id, session.session_id);

  return NextResponse.json({
    url: session.url,
    session_id: session.session_id,
  });
}
