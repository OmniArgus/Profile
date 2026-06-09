# Ihor Dziubynskyi — Portfolio

A terminal-hacker themed portfolio site for a smart contract auditor. Built with
**Next.js (App Router)** and **React**, statically exported so it drops onto any
host with zero server config.

## Quick start

```bash
npm install
npm run dev       # http://localhost:3000
```

## Editing your content

Everything you'd want to change lives in **one file**:

```
lib/profile.js
```

Name, role, blurb, email, socials, expertise groups, services, and the stats
strip are all there. The site reads from it — no other file needs touching.

To tweak the **terminal animation** in the hero (the lines that "type out"),
edit the `SCRIPT` array near the top of `components/Hero.js`.

To change **colors/theme**, edit the CSS variables at the top of
`app/globals.css` (`--green`, `--cyan`, `--bg`, etc.).

## Build & deploy

```bash
npm run build
```

This produces a fully static site in the **`out/`** folder. Deploy that folder
anywhere:

### Vercel (recommended, zero config)
```bash
npm i -g vercel
vercel            # follow prompts; framework auto-detected
```

### Netlify
- Build command: `npm run build`
- Publish directory: `out`
Or drag the `out/` folder onto https://app.netlify.com/drop

### GitHub Pages
1. Push this repo to GitHub.
2. In the repo, enable Pages → "GitHub Actions".
3. The `out/` folder is your site. (If deploying to
   `username.github.io/repo`, set `basePath: "/repo"` in `next.config.mjs`.)

### Cloudflare Pages / S3 / any static host
Upload the contents of `out/`. Done.

## Project structure

```
app/
  layout.js        # <html> shell, metadata, SEO tags
  page.js          # page composition (about / expertise / services / contact)
  globals.css      # the entire theme
components/
  Nav.js           # sticky top nav
  Hero.js          # animated terminal hero  (client)
  Reveal.js        # scroll-reveal wrapper    (client)
lib/
  profile.js       # ← YOUR CONTENT lives here
next.config.mjs    # static export config
```

## Notes
- Respects `prefers-reduced-motion` — animations disable for users who ask.
- Fully responsive; nav collapses on small screens.
- No tracking, no external fonts, no runtime dependencies beyond React.
