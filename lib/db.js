// ─────────────────────────────────────────────────────────────────────────────
// Tiny data layer over Postgres (@vercel/postgres).
// On Vercel: add the Postgres integration and the POSTGRES_URL env vars are
// injected automatically. Locally: set POSTGRES_URL to a Neon/Supabase URL.
// Tables are created lazily on first use — no migration step required.
// ─────────────────────────────────────────────────────────────────────────────

import { sql } from "@vercel/postgres";

let schemaReady;

export async function ensureSchema() {
  if (!schemaReady) {
    schemaReady = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS contacts (
          id               TEXT PRIMARY KEY,
          name             TEXT NOT NULL,
          contact_method   TEXT NOT NULL,
          contact_value    TEXT NOT NULL,
          message          TEXT NOT NULL,
          session_id       TEXT,
          status           TEXT NOT NULL DEFAULT 'PENDING',
          reason           TEXT,
          kyc_full_name    TEXT,
          id_issuing_state TEXT,
          id_nationality   TEXT,
          phone_number     TEXT,
          phone_flags      TEXT,
          created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
          verified_at      TIMESTAMPTZ
        )
      `;
      // Idempotency ledger — one row per processed webhook delivery (event_id).
      await sql`
        CREATE TABLE IF NOT EXISTS webhook_events (
          event_id   TEXT PRIMARY KEY,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `;
    })();
  }
  await schemaReady;
}

export async function createContact({ id, name, method, value, message }) {
  await sql`
    INSERT INTO contacts (id, name, contact_method, contact_value, message)
    VALUES (${id}, ${name}, ${method}, ${value}, ${message})
  `;
}

export async function attachSession(id, sessionId) {
  await sql`
    UPDATE contacts
    SET session_id = ${sessionId}, status = 'AWAITING_VERIFICATION'
    WHERE id = ${id}
  `;
}

export async function setStatus(sessionId, status, reason = null) {
  await sql`
    UPDATE contacts SET status = ${status}, reason = ${reason}
    WHERE session_id = ${sessionId}
  `;
}

export async function setResult(sessionId, r) {
  await sql`
    UPDATE contacts SET
      status = ${r.status},
      reason = ${r.reason},
      kyc_full_name = ${r.fullName},
      id_issuing_state = ${r.issuing},
      id_nationality = ${r.nationality},
      phone_number = ${r.phoneNumber},
      phone_flags = ${r.phoneFlags},
      verified_at = now()
    WHERE session_id = ${sessionId}
  `;
}

export async function getBySession(sessionId) {
  const { rows } = await sql`
    SELECT status, reason FROM contacts WHERE session_id = ${sessionId} LIMIT 1
  `;
  return rows[0] || null;
}

export async function listContacts() {
  const { rows } = await sql`
    SELECT id, name, contact_method, contact_value, message, status, reason,
           kyc_full_name, id_issuing_state, id_nationality, phone_number,
           phone_flags, created_at, verified_at
    FROM contacts
    ORDER BY created_at DESC
    LIMIT 200
  `;
  return rows;
}

// Returns true the FIRST time an event_id is seen, false on every replay.
export async function markEventNew(eventId) {
  if (!eventId) return true; // no id → can't dedupe, process it
  const { rowCount } = await sql`
    INSERT INTO webhook_events (event_id) VALUES (${eventId})
    ON CONFLICT (event_id) DO NOTHING
  `;
  return rowCount > 0;
}
