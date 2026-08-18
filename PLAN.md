# Website Proposal — Implementation Plan

A single Markdown file holds all proposal content. A static frontend renders it as a polished, client-facing website.

---

## Architecture Overview

```mermaid
flowchart LR
  MD["content/proposal.md"] --> Parser["Markdown parser"]
  Parser --> HTML["Semantic HTML"]
  HTML --> Layout["Site layout shell"]
  Layout --> CSS["Brand CSS"]
  CSS --> Static["Static build output"]
  Static --> Host["Netlify / Vercel / CF Pages"]
```

**Principle:** Content and presentation are separated. Editors change `.md`; designers and developers own layout and CSS.

---

## Repository Structure

```
/
├── content/
│   └── proposal.md          # All proposal copy (single source of truth)
├── public/
│   ├── favicon.svg
│   └── og-image.png         # Social preview (optional)
├── src/
│   ├── styles/
│   │   ├── tokens.css       # Colors, fonts, spacing
│   │   ├── base.css         # Reset, typography
│   │   ├── layout.css       # Header, nav, footer, sections
│   │   └── components.css   # Cards, tables, CTAs, hero
│   ├── scripts/
│   │   └── main.js          # Optional: smooth scroll, mobile nav
│   └── index.html           # Shell: nav + content mount point
├── PLAN.md                  # This file
├── package.json
└── README.md
```

For a multi-page site later, add `content/about.md`, `content/services.md`, etc., and one HTML template per route—or use a static site generator to generate routes automatically.

---

## Content Model

### Front matter (YAML at top of `.md`)

Metadata drives the page `<title>`, Open Graph tags, and optional PDF export headers:

```yaml
---
title: Website Proposal
client: Acme Corp
date: August 18, 2026
author: Your Studio Name
status: Draft
---
```

### Body conventions

Map Markdown elements to website components:

| Markdown | Website treatment |
|----------|-------------------|
| `# H1` | Hero title (once per doc) |
| `> blockquote` | Lead / executive summary callout |
| `## H2` | Major sections (with scroll-spy nav) |
| `### H3` | Subsections |
| `---` | Section divider / visual break |
| Tables | Styled data grids (timeline, pricing) |
| Lists | Feature bullets, numbered steps |
| `**bold**` | Emphasis in prose and table cells |

Keep navigation labels and footer content in a small `site.config.json` (or front matter) so they are not duplicated inside the proposal body.

---

## Frontend Styling Strategy

### 1. Design tokens (`tokens.css`)

Define once, reuse everywhere:

```css
:root {
  --color-bg: #fafafa;
  --color-surface: #ffffff;
  --color-text: #1a1a1a;
  --color-muted: #6b7280;
  --color-accent: #2563eb;
  --color-accent-hover: #1d4ed8;
  --font-sans: "Inter", system-ui, sans-serif;
  --font-display: "Inter", system-ui, sans-serif;
  --max-width: 72rem;
  --section-padding: clamp(3rem, 8vw, 6rem);
  --radius: 0.5rem;
  --shadow: 0 1px 3px rgb(0 0 0 / 0.08);
}
```

### 2. Layout shell

Every page shares:

- **Sticky header** — logo, section anchor links, “Contact” CTA
- **Main content** — rendered Markdown in a centered column (~65ch for prose, wider for tables)
- **Footer** — contact block, copyright, optional social links

### 3. Section-aware styling

Use `:target` or scroll-spy JS to highlight nav items. Style `h2` as full-width section headers with subtle background bands so long proposals remain scannable.

### 4. Print / PDF

Add `@media print` rules: hide nav, expand accordions, ensure tables don’t break awkwardly. Enables “Print to PDF” for clients who want a downloadable version from the same Markdown source.

---

## Technology Options

Choose based on team comfort and future growth:

| Approach | Best for | Trade-offs |
|----------|----------|------------|
| **A. Vite + markdown-it** | Single proposal page, minimal deps | Manual routing if site grows |
| **B. Astro** | Multi-page marketing sites, great DX | Slightly more setup |
| **C. Eleventy (11ty)** | Markdown-first, zero JS default | Template learning curve |
| **D. WordPress + MD plugin** | Client must edit in WP admin later | Heavier hosting, not pure `.md` in repo |

**Recommendation:** Start with **Vite + markdown-it** for a one-document proposal; migrate to **Astro** if you add blog, case studies, or multiple landing pages.

---

## Build & Render Pipeline

1. Read `content/proposal.md`
2. Parse YAML front matter → inject into `<head>` meta tags
3. Convert Markdown body → HTML (with `markdown-it` + `markdown-it-anchor` for section IDs)
4. Inject HTML into `index.html` template
5. Bundle CSS; optionally minify JS
6. Output to `dist/` for static hosting

Example npm scripts:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  }
}
```

---

## Deployment

1. Connect GitHub repo to Netlify or Vercel
2. Build command: `npm run build`
3. Publish directory: `dist`
4. Optional: password-protect preview URLs for draft proposals (`status: Draft` in front matter → noindex meta tag)

---

## Content Workflow

1. **Draft** — Edit `content/proposal.md` locally or in GitHub
2. **Preview** — `npm run dev` → hot reload on save
3. **Review** — Share preview URL with client
4. **Publish** — Merge to `main` → auto-deploy
5. **Export** — Browser print-to-PDF or CI step using Playwright/Puppeteer for branded PDFs

---

## Implementation Phases

### Phase 1 — Foundation (Day 1)
- [x] Initialize Vite project
- [x] Add `content/proposal.md` with full proposal structure
- [x] Wire markdown-it parser and HTML injection
- [x] Basic typography and layout CSS

### Phase 2 — Website polish (Day 2)
- [x] Header with anchor navigation from `h2` headings
- [x] Styled tables, blockquotes, and section bands
- [x] Mobile-responsive nav (hamburger)
- [x] Favicon and meta / Open Graph tags from front matter

### Phase 3 — Client-ready (Day 3)
- [x] Print stylesheet
- [x] Accessibility pass (focus states, contrast, heading order)
- [ ] Lighthouse performance tuning
- [ ] Deploy to staging URL
- [x] README for “how to edit the proposal”

### Phase 4 — Optional enhancements
- [ ] Multiple proposals via `content/*.md` routes
- [ ] Theme switcher (light / dark)
- [ ] Client-specific branding via CSS variables per project
- [ ] Automated PDF generation in CI

---

## Accessibility & Performance Checklist

- Semantic HTML from Markdown (headings in order, no skipped levels)
- Color contrast ≥ 4.5:1 for body text
- Focus-visible styles on links and buttons
- `lang` attribute on `<html>`
- Lazy-load images if added later
- Target Lighthouse scores: Performance 90+, Accessibility 95+

---

## Security & Privacy

- Static site: no server-side attack surface
- If using third-party forms, disclose privacy policy
- Do not commit client secrets; use environment variables for API keys in CI only

---

## Summary

| Goal | Solution |
|------|----------|
| All content in one place | `content/proposal.md` |
| Looks like a real website | Shared layout shell + component CSS |
| Easy to update | Edit Markdown, redeploy |
| Client-ready deliverable | Hosted URL + optional PDF export |

The Vite project is scaffolded: `content/proposal.md` is parsed at build time and rendered in a styled site shell. Run `npm install` then `npm run dev` to preview.
