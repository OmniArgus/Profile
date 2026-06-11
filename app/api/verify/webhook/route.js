import { NextResponse } from "next/server";
import { ensureSchema, setStatus, setResult, markEventNew } from "@/lib/db";
import { verifyWebhook, getDecision, evaluateUsPerson } from "@/lib/didit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Map Didit's mixed-case session status strings to our internal status when the
// session is NOT an Approved one (Approved is handled via the US gate instead).
function normalize(status) {
  switch (status) {
    case "Declined":
      return ["DECLINED", "Identity verification was declined."];
    case "In Review":
      return ["IN_REVIEW", "Your verification is under manual review."];
    case "In Progress":
      return ["IN_PROGRESS", null];
    case "Awaiting User":
      return ["AWAITING_USER", null];
    case "Resubmitted":
      return ["RESUBMITTED", "Some steps need to be redone."];
    case "Abandoned":
      return ["ABANDONED", "The verification was not completed."];
    case "Expired":
      return ["EXPIRED", "The verification session expired."];
    case "Kyc Expired":
      return ["KYC_EXPIRED", "A previous verification has expired."];
    case "Not Started":
      return ["AWAITING_VERIFICATION", null];
    default:
      return [String(status || "UPDATED").toUpperCase().replace(/\s+/g, "_"), null];
  }
}

export async function POST(request) {
  // RAW body first — the signature is computed over these exact bytes.
  const raw = await request.text();

  let event;
  try {
    event = verifyWebhook(raw, request.headers, process.env.DIDIT_WEBHOOK_SECRET);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 401 });
  }

  try {
    await ensureSchema();

    // Idempotency: process each delivery's event_id exactly once.
    const isNew = await markEventNew(event.event_id);
    if (!isNew) return NextResponse.json({ ok: true, deduped: true });

    const sessionId = event.session_id;
    const status = event.status;
    if (!sessionId) return NextResponse.json({ ok: true });

    if (status === "Approved") {
      // Workflow passed (genuine ID + liveness + face + phone OTP). The webhook
      // body is signed, so event.decision is trustworthy; fall back to a fetch.
      let decision = event.decision;
      if (!decision) {
        try {
          decision = await getDecision(sessionId);
        } catch (e) {
          await setStatus(
            sessionId,
            "IN_REVIEW",
            "Approved, but decision lookup failed: " + e.message
          );
          return NextResponse.json({ ok: true });
        }
      }
      const result = evaluateUsPerson(decision);
      await setResult(sessionId, result);
    } else {
      const [internal, reason] = normalize(status);
      await setStatus(sessionId, internal, reason);
    }
  } catch (e) {
    // Return 2xx so Didit doesn't retry on our internal hiccup; log for ops.
    console.error("didit webhook error:", e);
  }

  return NextResponse.json({ ok: true });
}
