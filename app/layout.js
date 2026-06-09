import "./globals.css";
import { profile } from "@/lib/profile";

export const metadata = {
  title: `${profile.name} — ${profile.role}`,
  description: profile.blurb,
  keywords: [
    "smart contract auditor",
    "solidity security",
    "blockchain audit",
    "web3 security researcher",
    "EVM",
    "DeFi audit",
    profile.name,
  ],
  authors: [{ name: profile.name, url: profile.github }],
  openGraph: {
    title: `${profile.name} — ${profile.role}`,
    description: profile.tagline,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${profile.name} — ${profile.role}`,
    description: profile.tagline,
  },
};

export const viewport = {
  themeColor: "#0a0e0f",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <div className="scanlines" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
