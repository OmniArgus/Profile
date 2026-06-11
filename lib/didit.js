// ─────────────────────────────────────────────────────────────────────────────
// Didit v3 API client + webhook verification (X-Signature-V2) + US-gate logic.
// Server-only. Never import into a client component.
//
// Verification API base: https://verification.didit.me  (every /v3/... endpoint)
// Hosted flow URL handed to the user comes back as `url` (on verify.didit.me).
// Docs: https://docs.didit.me
// ─────────────────────────────────────────────────────────────────────────────

import crypto from "crypto";

const BASE = process.env.DIDIT_BASE_URL || "https://verification.didit.me";

// US rule: documents report ISO-3166 alpha-3 (US -> "USA").
const US_ALPHA3 = "USA";

// ── Session ──────────────────────────────────────────────────────────────────

// POST /v3/session/ — returns { session_id, session_token, url, status, ... }
export async function createSession({ vendorData, callback, metadata }) {
  const apiKey = process.env.DIDIT_API_KEY;
  const workflowId = process.env.DIDIT_WORKFLOW_ID;
  if (!apiKey) throw new Error("DIDIT_API_KEY is not set");
  if (!workflowId) throw new Error("DIDIT_WORKFLOW_ID is not set");

  const res = await fetch(`${BASE}/v3/session/`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-api-key": apiKey },
    body: JSON.stringify({
      workflow_id: workflowId,
      vendor_data: vendorData,
      ...(callback ? { callback } : {}),
      ...(metadata ? { metadata } : {}),
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Didit create-session ${res.status}: ${detail}`);
  }
  return res.json();
}

// GET /v3/session/{id}/decision/ — full decision JSON (fallback if a webhook
// arrives without an embedded decision, or to re-fetch after a Simple-sig event).
export async function getDecision(sessionId) {
  const res = await fetch(`${BASE}/v3/session/${sessionId}/decision/`, {
    headers: { "x-api-key": process.env.DIDIT_API_KEY },
    cache: "no-store",
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Didit decision ${res.status}: ${detail}`);
  }
  return res.json();
}

// ── Webhook signature (canonical X-Signature-V2) ─────────────────────────────

// Whole-number floats -> integers (matches Didit's server-side normalisation).
function shortenFloats(v) {
  if (Array.isArray(v)) return v.map(shortenFloats);
  if (v && typeof v === "object") {
    return Object.fromEntries(
      Object.entries(v).map(([k, x]) => [k, shortenFloats(x)])
    );
  }
  if (typeof v === "number" && !Number.isInteger(v) && v % 1 === 0) {
    return Math.trunc(v);
  }
  return v;
}

// Recursive lexicographic key sort (arrays keep their order).
function sortKeys(v) {
  if (Array.isArray(v)) return v.map(sortKeys);
  if (v && typeof v === "object") {
    return Object.keys(v)
      .sort()
      .reduce((acc, k) => {
        acc[k] = sortKeys(v[k]);
        return acc;
      }, {});
  }
  return v;
}

// Verify a webhook is genuine + fresh. Returns the parsed body or throws.
export function verifyWebhook(rawBody, headers, secret) {
  if (!secret) throw new Error("DIDIT_WEBHOOK_SECRET is not set");

  // Replay protection: X-Timestamp within 5 minutes.
  const ts = Number(headers.get("x-timestamp"));
  if (!ts || Math.abs(Date.now() / 1000 - ts) > 300) {
    throw new Error("stale or missing timestamp");
  }

  const sig = headers.get("x-signature-v2") || "";
  if (!sig) throw new Error("missing x-signature-v2");

  const parsed = JSON.parse(rawBody);
  const canonical = JSON.stringify(sortKeys(shortenFloats(parsed)));
  const expected = crypto
    .createHmac("sha256", secret)
    .update(canonical, "utf8")
    .digest("hex");

  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    throw new Error("signature mismatch");
  }
  return parsed;
}

// ── US-person evaluation over a V3 decision (plural arrays) ───────────────────

function firstWith(arr, pred) {
  if (!Array.isArray(arr)) return null;
  return arr.find(pred) || arr[0] || null;
}

// A phone_number counts as US if it carries the +1 country code.
function isUsPhoneNumber(num) {
  if (!num) return false;
  const digits = String(num).replace(/[^\d+]/g, "");
  if (digits.startsWith("+1")) return true;
  if (digits.startsWith("1") && digits.length === 11) return true;
  return false;
}

// Given a decision object, decide VERIFIED vs a rejection reason.
// Overall session "Approved" already means ID genuine + liveness + face match
// passed; here we add the US-only gate the workflow itself doesn't enforce.
export function evaluateUsPerson(decision) {
  const d = decision || {};
  const idv = firstWith(d.id_verifications, (x) => x && x.issuing_state) || {};
  const phone = firstWith(d.phone_verifications, () => true) || {};

  const issuing = idv.issuing_state || null; // alpha-3
  const nationality = idv.nationality || null; // alpha-3
  const fullName =
    [idv.first_name, idv.last_name].filter(Boolean).join(" ") || null;

  const phoneNumber = phone.phone_number || null;
  const isDisposable = Boolean(phone.is_disposable);
  const isVirtual = Boolean(phone.is_virtual);

  const usDocument = issuing === US_ALPHA3 || nationality === US_ALPHA3;
  const usPhone = isUsPhoneNumber(phoneNumber);
  const realPhone = !isDisposable && !isVirtual;

  let status;
  let reason = null;
  if (!usDocument) {
    status = "REJECTED_NON_US";
    reason = "Identity document was not issued by the United States.";
  } else if (!usPhone) {
    status = "REJECTED_PHONE";
    reason = "Phone number is not a US (+1) number.";
  } else if (!realPhone) {
    status = "REJECTED_PHONE";
    reason = "Phone number is virtual / disposable, not a real US line.";
  } else {
    status = "VERIFIED";
  }

  return {
    status,
    reason,
    fullName,
    issuing,
    nationality,
    phoneNumber,
    phoneFlags:
      [isDisposable && "disposable", isVirtual && "virtual"]
        .filter(Boolean)
        .join(",") || null,
  };
}
