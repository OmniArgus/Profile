"use client";

import { useState } from "react";

const METHODS = ["Email", "Telegram", "X / Twitter", "Other"];

export default function ContactGate() {
  const [form, setForm] = useState({
    name: "",
    contactMethod: "Email",
    contactValue: "",
    message: "",
  });
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    if (!consent) {
      setError("Please consent to identity verification to continue.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/contact/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      if (data.session_id) {
        try {
          sessionStorage.setItem("didit_session", data.session_id);
        } catch {}
      }
      // Hand off to Didit's hosted verification flow.
      window.location.href = data.url;
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <div className="gate">
      <div className="gate-note">
        <span className="ok">[secure]</span> To cut through spam, I only accept
        messages from <span className="hl">verified, real people</span>. You
        will complete a quick identity + phone check (US ID required) via{" "}
        <a href="https://didit.me" target="_blank" rel="noopener noreferrer">
          Didit
        </a>
        . Takes about a minute.
      </div>

      <form className="gate-form" onSubmit={onSubmit}>
        <div className="field">
          <label>name</label>
          <input
            value={form.name}
            onChange={set("name")}
            placeholder="Your name"
            maxLength={120}
            required
          />
        </div>

        <div className="field-row">
          <div className="field" style={{ flex: "0 0 150px" }}>
            <label>reach via</label>
            <select value={form.contactMethod} onChange={set("contactMethod")}>
              {METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div className="field" style={{ flex: 1 }}>
            <label>your contact</label>
            <input
              value={form.contactValue}
              onChange={set("contactValue")}
              placeholder="email / @handle"
              maxLength={200}
              required
            />
          </div>
        </div>

        <div className="field">
          <label>message</label>
          <textarea
            value={form.message}
            onChange={set("message")}
            placeholder="What do you need reviewed? Scope, timeline, links..."
            rows={5}
            maxLength={2000}
            required
          />
        </div>

        <label className="consent">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
          />
          <span>
            I consent to identity &amp; phone verification by Didit, and to my
            verification result being shared with the site owner. My government
            ID and selfie are processed by Didit under their privacy policy.
          </span>
        </label>

        {error ? <div className="gate-error">! {error}</div> : null}

        <button
          className="btn btn-primary"
          type="submit"
          disabled={loading || !consent}
        >
          {loading ? "▸ starting secure check..." : "▸ Verify & send message"}
        </button>
        <p className="gate-fine">
          <span className="comment">
            // your ID is processed by Didit, not stored on this site — only the
            verification result + your message reach the inbox.
          </span>
        </p>
      </form>
    </div>
  );
}
