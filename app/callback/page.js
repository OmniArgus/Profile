"use client";

import { useEffect, useState } from "react";

const TERMINAL = [
  "VERIFIED",
  "REJECTED_NON_US",
  "REJECTED_PHONE",
  "DECLINED",
  "EXPIRED",
  "ABANDONED",
  "IN_REVIEW",
];

function view(status, reason) {
  switch (status) {
    case "VERIFIED":
      return {
        glyph: "✓",
        cls: "ok",
        title: "Verified — message delivered",
        body: "You're confirmed as a real US person. Your message is in the inbox and I'll get back to you shortly.",
      };
    case "REJECTED_NON_US":
      return {
        glyph: "✕",
        cls: "warn",
        title: "Verification complete — outside US",
        body:
          reason ||
          "Your ID wasn't US-issued. This inbox only accepts US-verified contacts.",
      };
    case "REJECTED_PHONE":
      return {
        glyph: "✕",
        cls: "warn",
        title: "Phone check failed",
        body:
          reason ||
          "The phone number didn't pass as a real US line (VoIP/virtual numbers are rejected).",
      };
    case "DECLINED":
      return {
        glyph: "✕",
        cls: "err",
        title: "Verification declined",
        body: "The identity check didn't pass. You can try again from the contact section.",
      };
    case "IN_REVIEW":
      return {
        glyph: "…",
        cls: "warn",
        title: "Under review",
        body: "Your verification needs a manual look. Check back shortly.",
      };
    case "EXPIRED":
    case "ABANDONED":
      return {
        glyph: "…",
        cls: "warn",
        title: "Verification not finished",
        body: "The session expired or was abandoned. Head back and start again.",
      };
    default:
      return {
        glyph: "▮",
        cls: "muted",
        title: "Verifying your identity…",
        body: "Hang tight — confirming the result with the verification provider.",
      };
  }
}

export default function CallbackPage() {
  const [status, setStatus] = useState("PENDING");
  const [reason, setReason] = useState(null);

  useEffect(() => {
    let sid = null;
    try {
      sid =
        new URLSearchParams(window.location.search).get("session_id") ||
        sessionStorage.getItem("didit_session");
    } catch {}

    if (!sid) {
      setStatus("UNKNOWN");
      return;
    }

    let stop = false;
    let tries = 0;

    async function poll() {
      if (stop) return;
      tries += 1;
      try {
        const res = await fetch(
          `/api/contact/status?session_id=${encodeURIComponent(sid)}`,
          { cache: "no-store" }
        );
        const data = await res.json();
        if (data.status) {
          setStatus(data.status);
          setReason(data.reason || null);
          if (TERMINAL.includes(data.status)) return; // done
        }
      } catch {}
      if (tries < 40) setTimeout(poll, 2500); // ~100s max
    }
    poll();
    return () => {
      stop = true;
    };
  }, []);

  const v = view(status, reason);

  return (
    <main className="callback-wrap">
      <div className="terminal callback-card">
        <div className="terminal-bar">
          <span className="dot r" />
          <span className="dot y" />
          <span className="dot g" />
          <span className="terminal-title">verify — result</span>
        </div>
        <div className="terminal-body">
          <div className={`callback-glyph ${v.cls}`}>{v.glyph}</div>
          <h1 className="callback-title">{v.title}</h1>
          <p className="callback-body">{v.body}</p>
          {!TERMINAL.includes(status) && status !== "UNKNOWN" ? (
            <p className="out" style={{ marginTop: 14 }}>
              <span className="cursor" /> polling status…
            </p>
          ) : null}
          <a className="btn btn-ghost" href="/" style={{ marginTop: 26 }}>
            ← back to portfolio
          </a>
        </div>
      </div>
    </main>
  );
}
