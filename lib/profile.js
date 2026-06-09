// ─────────────────────────────────────────────────────────────────────────────
// Single source of truth for your portfolio content.
// Edit the values here and the whole site updates. No other file needs changes.
// ─────────────────────────────────────────────────────────────────────────────

export const profile = {
  name: "Ihor Dziubynskyi",
  handle: "OmniArgus",
  role: "Smart Contract Auditor",
  tagline: "Breaking Solidity before the attackers do.",
  // One or two sentences. Shown in the hero "whoami" output.
  blurb:
    "Independent security researcher focused on EVM smart contracts. I review Solidity and Vyper codebases for critical vulnerabilities — reentrancy, access control, oracle manipulation, and economic exploits — and help protocols ship code that holds up under adversarial conditions.",

  email: "ihordziubynskyi@gmail.com",
  github: "https://github.com/OmniArgus",
  githubHandle: "OmniArgus",
  // Optional — leave as empty string "" to hide the link.
  twitter: "",
  twitterHandle: "",
  telegram: "",
  telegramHandle: "",

  location: "Remote · UTC+2",
  availability: "Available for private audits & contest collaborations",

  // ── Areas of expertise (rendered as a skills grid) ──────────────────────────
  expertise: [
    {
      title: "Vulnerability Research",
      items: [
        "Reentrancy & cross-function state",
        "Access control & privilege escalation",
        "Oracle / price manipulation",
        "Economic & MEV attack vectors",
        "Signature replay & malleability",
      ],
    },
    {
      title: "Languages & EVM",
      items: [
        "Solidity",
        "Vyper",
        "Yul / inline assembly",
        "EVM internals & gas",
        "Storage layout & proxies",
      ],
    },
    {
      title: "Protocol Domains",
      items: [
        "DeFi (AMMs, lending, staking)",
        "ERC-20 / 721 / 1155 / 4626",
        "Upgradeable / UUPS proxies",
        "Cross-chain & bridges",
        "Governance & vesting",
      ],
    },
    {
      title: "Tooling",
      items: [
        "Foundry (forge, cast)",
        "Hardhat",
        "Slither / Aderyn",
        "Echidna / Medusa fuzzing",
        "Halmos symbolic execution",
      ],
    },
  ],

  // ── Services offered ────────────────────────────────────────────────────────
  services: [
    {
      cmd: "private-audit",
      title: "Private Security Review",
      desc: "End-to-end manual review of your codebase with a detailed report: severity-rated findings, proof-of-concept exploits, and remediation guidance. Free fix-review round included.",
    },
    {
      cmd: "contest-audit",
      title: "Competitive Audits",
      desc: "I compete on public audit contests (Code4rena, Sherlock, Cantina). Engage me for a focused, time-boxed deep dive on high-stakes contracts.",
    },
    {
      cmd: "fuzzing",
      title: "Invariant & Fuzz Testing",
      desc: "Property-based and invariant test suites built with Foundry, Echidna, and Halmos to catch the edge cases unit tests miss.",
    },
    {
      cmd: "retainer",
      title: "Ongoing Retainer",
      desc: "Continuous security partnership — review every PR and upgrade before it reaches mainnet, with priority turnaround.",
    },
  ],

  // ── Optional stats strip. Set any value to "" to hide that stat. ─────────────
  stats: [
    { label: "Focus", value: "EVM / Solidity" },
    { label: "Engagement", value: "Private + Contest" },
    { label: "Reports", value: "PoC-backed" },
    { label: "Response", value: "< 24h" },
  ],
};
