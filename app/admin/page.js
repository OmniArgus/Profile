"use client";

import { useEffect, useState } from "react";

const STATUS_CLS = {
  VERIFIED: "ok",
  REJECTED_NON_US: "warn",
  REJECTED_PHONE: "warn",
  DECLINED: "err",
  IN_REVIEW: "warn",
  AWAITING_VERIFICATION: "muted",
  PENDING: "muted",
};

export default function AdminPage() {
  const [token, setToken] = useState("");
  const [authed, setAuthed] = useState(false);
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    try {
      const t = localStorage.getItem("admin_token");
      if (t) {
        setToken(t);
        load(t);
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function load(t) {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/contacts", {
        headers: { "x-admin-token": t },
        cache: "no-store",
      });
      if (res.status === 401) throw new Error("Wrong token.");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load.");
      setRows(data.contacts || []);
      setAuthed(true);
      try {
        localStorage.setItem("admin_token", t);
      } catch {}
    } catch (e) {
      setError(e.message);
      setAuthed(false);
    } finally {
      setLoading(false);
    }
  }

  if (!authed) {
    return (
      <main className="admin-wrap">
        <div className="terminal" style={{ maxWidth: 440, margin: "0 auto" }}>
          <div className="terminal-bar">
            <span className="dot r" />
            <span className="dot y" />
            <span className="dot g" />
            <span className="terminal-title">admin — auth</span>
          </div>
          <div className="terminal-body">
            <div className="section-label" style={{ marginBottom: 16 }}>
              sudo login
            </div>
            <div className="field">
              <label>admin token</label>
              <input
                type="password"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="ADMIN_TOKEN"
                onKeyDown={(e) => e.key === "Enter" && load(token)}
              />
            </div>
            {error ? <div className="gate-error">! {error}</div> : null}
            <button
              className="btn btn-primary"
              onClick={() => load(token)}
              disabled={loading || !token}
              style={{ marginTop: 14 }}
            >
              {loading ? "checking…" : "▸ unlock"}
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="admin-wrap">
      <div className="wrap">
        <div className="admin-head">
          <h1 className="section-title" style={{ margin: 0 }}>
            Contact inbox
          </h1>
          <div style={{ display: "flex", gap: 12 }}>
            <button className="btn btn-ghost" onClick={() => load(token)}>
              ↻ refresh
            </button>
            <button
              className="btn btn-ghost"
              onClick={() => {
                try {
                  localStorage.removeItem("admin_token");
                } catch {}
                setAuthed(false);
                setToken("");
              }}
            >
              log out
            </button>
          </div>
        </div>

        {rows.length === 0 ? (
          <p className="out">No messages yet.</p>
        ) : (
          <div className="admin-list">
            {rows.map((r) => (
              <div className="admin-card" key={r.id}>
                <div className="admin-card-top">
                  <span className={`tag ${STATUS_CLS[r.status] || "muted"}`}>
                    {r.status}
                  </span>
                  <span className="out">
                    {new Date(r.created_at).toLocaleString()}
                  </span>
                </div>
                <div className="admin-grid">
                  <span className="k">claimed name</span>
                  <span className="v">{r.name}</span>
                  <span className="k">reach via</span>
                  <span className="v">
                    {r.contact_method}: {r.contact_value}
                  </span>
                  {r.kyc_full_name ? (
                    <>
                      <span className="k">verified id name</span>
                      <span className="v ok">{r.kyc_full_name}</span>
                    </>
                  ) : null}
                  {r.id_issuing_state ? (
                    <>
                      <span className="k">id country</span>
                      <span className="v">{r.id_issuing_state}</span>
                    </>
                  ) : null}
                  {r.phone_number ? (
                    <>
                      <span className="k">phone</span>
                      <span className="v">
                        {r.phone_number}
                        {r.phone_flags ? (
                          <span className="warn"> ⚠ {r.phone_flags}</span>
                        ) : null}
                      </span>
                    </>
                  ) : null}
                  {r.reason ? (
                    <>
                      <span className="k">note</span>
                      <span className="v warn">{r.reason}</span>
                    </>
                  ) : null}
                </div>
                <div className="admin-msg">{r.message}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
