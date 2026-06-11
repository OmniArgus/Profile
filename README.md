# Ihor Dziubynskyi — Portfolio + Verified Contact Gate

A terminal-hacker themed portfolio for a smart contract auditor (**Next.js 15
App Router + JavaScript**). The contact form is gated behind **Didit v3**
identity + phone verification — only a **real, US-verified person** can get a
message into your inbox.

---

## How the gate works

```
Visitor fills contact form  →  POST /api/contact/start
   → creates a Didit session (workflow_id), stores a PENDING contact row
   → redirects visitor to the Didit-hosted flow (url on verify.didit.me)
Didit posts result          →  POST /api/verify/webhook
   → verifies X-Signature-V2 (canonical HMAC) + X-Timestamp freshness
   → dedupes on event_id, then dispatches on status
   → on "Approved": reads the signed decision and enforces the US rule:
        • id_verifications[].issuing_state (or nationality) === "USA"
        • phone_verifications[].phone_number is +1, not virtual/disposable
   → row becomes VERIFIED (or REJECTED_NON_US / REJECTED_PHONE / DECLINED / …)
Visitor lands on /callback  →  polls /api/contact/status, sees the result
You read messages at /admin →  protected by ADMIN_TOKEN
```

> **"US person" caveat:** this proves a *real human with a US-issued ID and a
> real US phone line* — a strong anti-scammer filter, not legal proof of
> citizenship/residency. The country rule lives in `lib/didit.js`
> (`US_ALPHA3` + `isUsPhoneNumber`).

---

## 1. Provision Didit (one-time)

You need three secrets: **API key**, **workflow id**, **webhook secret**.

### a) Get an API key
Sign up at **https://business.didit.me** → create an **Application** → copy the
**API key**. (Or do it programmatically — register + verify-email against a real
inbox, per Didit's docs; the verify-email response contains `application.api_key`.)

### b) Create a workflow (modules: ID + Liveness + Face + Phone)
Console → **Workflows → Create**, or via API:

```bash
curl -X POST https://verification.didit.me/v3/workflows/ \
  -H "x-api-key: $DIDIT_API_KEY" -H "Content-Type: application/json" \
  -d '{
    "workflow_label": "US Contact Gate",
    "features": [
      { "feature": "OCR" },
      { "feature": "LIVENESS", "config": { "face_liveness_method": "PASSIVE" } },
      { "feature": "FACE_MATCH" },
      { "feature": "PHONE_VERIFICATION" }
    ]
  }'
# → save response.workflow_id as DIDIT_WORKFLOW_ID
```

### c) Register the webhook destination (returns the secret)
```bash
curl -X POST https://verification.didit.me/v3/webhook/destinations/ \
  -H "x-api-key: $DIDIT_API_KEY" -H "Content-Type: application/json" \
  -d '{
    "label": "Contact gate",
    "url": "https://YOUR-DOMAIN/api/verify/webhook",
    "webhook_version": "v3",
    "subscribed_events": ["status.updated", "data.updated"]
  }'
# → save response.secret_shared_key as DIDIT_WEBHOOK_SECRET
```
(You can also create the destination in the console under **Developers →
Webhooks**.)

### Database
Any Postgres. Easiest: the **Vercel Postgres** integration (Storage tab) — it
auto-injects `POSTGRES_URL`. Tables are created automatically on first request;
no migration step.

---

## 2. Local development

```bash
npm install
cp .env.example .env.local      # fill in the values
npm run dev                     # http://localhost:3000
```

Webhooks need a public URL. Tunnel your machine and point the destination at it:

```bash
npx localtunnel --port 3000     # or cloudflared tunnel --url http://localhost:3000
# set NEXT_PUBLIC_BASE_URL + the webhook destination URL to the printed https URL
```

---

## 3. Deploy to Vercel

1. Push to GitHub → **vercel.com → Add New → Project → Import** (Next.js auto-detected).
2. **Storage → Create Postgres** (or connect Neon) → sets `POSTGRES_URL`.
3. **Settings → Environment Variables:**
   | Var | Value |
   |---|---|
   | `DIDIT_API_KEY` | Didit API key |
   | `DIDIT_WORKFLOW_ID` | your workflow id |
   | `DIDIT_WEBHOOK_SECRET` | webhook `secret_shared_key` |
   | `DIDIT_BASE_URL` | `https://verification.didit.me` |
   | `NEXT_PUBLIC_BASE_URL` | `https://your-domain.vercel.app` |
   | `ADMIN_TOKEN` | long random string |
4. Redeploy, then set the Didit webhook destination URL to
   `https://your-domain.vercel.app/api/verify/webhook`.

> Not a static export anymore (it has API routes) — deploy via **Git import**,
> not the static drag-and-drop. Vercel runs the routes as serverless functions.

---

## Status state machine

Didit's mixed-case session statuses map to internal statuses in
`app/api/verify/webhook/route.js`. `"Approved"` is special-cased through the
US gate → `VERIFIED` / `REJECTED_NON_US` / `REJECTED_PHONE`. Everything else
(`Declined`, `In Review`, `In Progress`, `Awaiting User`, `Resubmitted`,
`Abandoned`, `Expired`, `Kyc Expired`, `Not Started`) is stored as-is for the
`/callback` and `/admin` views.

## Webhook security (implemented)
- **X-Signature-V2** verified with canonical re-serialisation
  (`shortenFloats → sortKeys → JSON.stringify`) + HMAC-SHA256, constant-time
  compare (`lib/didit.js: verifyWebhook`).
- **X-Timestamp** must be within 300s (replay protection).
- **event_id** idempotency ledger (`webhook_events` table) — each delivery
  processed once.
- Returns `2xx` quickly; bad signature/timestamp → `401`.

## Editing content
- Your info: `lib/profile.js`
- Hero terminal animation: `SCRIPT` in `components/Hero.js`
- Theme/colors: CSS vars at the top of `app/globals.css`
- Country rule: `lib/didit.js` (`US_ALPHA3`, `isUsPhoneNumber`)
- Gate copy + consent text: `components/ContactGate.js`

## Project structure
```
app/
  page.js                      # portfolio + contact gate
  callback/page.js             # post-verification result screen (polls status)
  admin/page.js                # token-protected inbox
  api/
    contact/start/route.js     # create Didit session + store contact
    contact/status/route.js    # poll a session's status (for /callback)
    verify/webhook/route.js     # Didit webhook → verify → US gate → DB
    admin/contacts/route.js    # list contacts (x-admin-token protected)
lib/
  profile.js                   # YOUR CONTENT
  didit.js                     # v3 client + V2 signature + US evaluation
  db.js                        # Postgres (contacts + webhook_events)
components/  Hero.js  Nav.js  Reveal.js  ContactGate.js
```

## Privacy
The webhook stores the verification **result** (legal name, ID issuing country,
phone metadata) so you can see who contacted you. The raw ID/selfie is processed
and held by **Didit**, not this site. The form shows a consent disclosure before
verification opens; make sure your handling meets your local obligations.
