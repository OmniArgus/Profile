"use client";

import { useEffect, useState } from "react";
import { profile } from "@/lib/profile";

// Lines that "type out" in the hero terminal.
const SCRIPT = [
  { type: "cmd", text: "whoami" },
  { type: "out", text: `${profile.name} — ${profile.role}` },
  { type: "cmd", text: "cat ./mission.txt" },
  { type: "ok", text: profile.tagline },
  { type: "cmd", text: "./scan --target contracts/ --depth max" },
  { type: "out", text: "[*] enumerating attack surface..." },
  { type: "warn", text: "[!] thinking like an adversary" },
  { type: "ok", text: "[✓] ready to review your protocol" },
];

const TYPE_SPEED = 26; // ms per char
const LINE_PAUSE = 360; // ms between lines

export default function Hero() {
  const [lines, setLines] = useState([]); // completed lines
  const [current, setCurrent] = useState(""); // line being typed
  const [done, setDone] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let li = 0;
    let ci = 0;
    let timer;

    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduce) {
      setLines(SCRIPT);
      setDone(true);
      return;
    }

    const tick = () => {
      if (cancelled) return;
      if (li >= SCRIPT.length) {
        setDone(true);
        return;
      }
      const line = SCRIPT[li];
      if (ci <= line.text.length) {
        setCurrent(line.text.slice(0, ci));
        ci += 1;
        timer = setTimeout(tick, TYPE_SPEED);
      } else {
        setLines((prev) => [...prev, line]);
        setCurrent("");
        li += 1;
        ci = 0;
        timer = setTimeout(tick, LINE_PAUSE);
      }
    };

    timer = setTimeout(tick, 500);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  const activeLine = !done ? SCRIPT[lines.length] : null;

  return (
    <header id="top" className="hero">
      <div className="wrap">
        <div className="hero-grid">
          {/* left: identity */}
          <div>
            <span className="badge">
              <span className="pulse" />
              {profile.availability}
            </span>
            <h1 className="hero-name">
              <span className="bracket">&lt;</span>
              {profile.name}
              <span className="bracket">/&gt;</span>
            </h1>
            <div className="hero-role">
              {profile.role}
              <span className="blink"> ▮</span>
            </div>
            <p className="hero-tag">{profile.blurb}</p>
            <div className="cta-row">
              <a className="btn btn-primary" href={`mailto:${profile.email}`}>
                ▸ Request an audit
              </a>
              <a
                className="btn btn-ghost"
                href={profile.github}
                target="_blank"
                rel="noopener noreferrer"
              >
                {"</>"} GitHub
              </a>
            </div>
          </div>

          {/* right: live terminal */}
          <div className="terminal" aria-hidden="true">
            <div className="terminal-bar">
              <span className="dot r" />
              <span className="dot y" />
              <span className="dot g" />
              <span className="terminal-title">
                {profile.githubHandle}@audit — zsh
              </span>
            </div>
            <div className="terminal-body">
              {lines.map((l, i) => (
                <Line key={i} line={l} />
              ))}
              {activeLine ? (
                <Line line={{ ...activeLine, text: current }} typing />
              ) : null}
              {done ? (
                <div className="prompt-line">
                  <Prompt />
                  <span className="cursor" />
                </div>
              ) : null}
            </div>
          </div>
        </div>

        {profile.stats?.some((s) => s.value) ? (
          <div className="stats">
            {profile.stats
              .filter((s) => s.value)
              .map((s) => (
                <div className="stat" key={s.label}>
                  <div className="v">{s.value}</div>
                  <div className="l">{s.label}</div>
                </div>
              ))}
          </div>
        ) : null}
      </div>
    </header>
  );
}

function Prompt() {
  return (
    <>
      <span className="usr">{profile.githubHandle.toLowerCase()}</span>
      <span className="at">@</span>
      <span className="host">audit</span>
      <span className="dollar"> $</span>
    </>
  );
}

function Line({ line, typing }) {
  if (line.type === "cmd") {
    return (
      <div className="prompt-line">
        <Prompt />
        <span className="cmd">{line.text}</span>
        {typing ? <span className="cursor" /> : null}
      </div>
    );
  }
  const cls =
    line.type === "ok"
      ? "ok"
      : line.type === "warn"
      ? "warn"
      : "out";
  return (
    <div className={cls} style={{ paddingLeft: 2 }}>
      {line.text}
      {typing ? <span className="cursor" /> : null}
    </div>
  );
}
