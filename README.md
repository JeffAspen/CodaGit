# Website Proposal Site

A client-facing proposal website. **All copy lives in one Markdown file.** The frontend is a static Vite site that styles that Markdown like a real marketing page.

## Quick start

```bash
npm install
npm run dev
```

Open the local URL Vite prints (usually `http://localhost:5173`).

| Command | What it does |
|---------|----------------|
| `npm run dev` | Live preview; reloads when Markdown or styles change |
| `npm run build` | Writes a static site to `dist/` |
| `npm run preview` | Serves the production build locally |

## Edit the proposal

1. Open [`content/proposal.md`](content/proposal.md).
2. Update the YAML front matter (`title`, `client`, `date`, `author`, `status`).
3. Edit the Markdown body. Headings, tables, lists, and blockquotes become the page layout.
4. Save. The browser reloads.

Studio name, email, phone, and the header CTA live in [`site.config.json`](site.config.json) so they are not duplicated in the proposal body.

If `status` is `Draft`, the page is served with `noindex, nofollow`.

## How it is structured

```
content/proposal.md      ← all proposal copy
site.config.json         ← studio / contact chrome
index.html               ← layout shell (header, hero, footer)
src/styles/              ← design tokens, layout, components, print
src/main.js              ← nav, section wrapping, mobile menu
src/vite-plugin-proposal.js  ← reads Markdown at build/dev time
```

The first `#` heading and the first `>` blockquote become the hero. Each `##` heading becomes a page section and a navigation link.

## Deploy

Build command: `npm run build`  
Publish directory: `dist`

Works on Netlify, Vercel, or Cloudflare Pages.

## Print / PDF

Use the browser print dialog. Navigation and buttons are hidden; tables stay intact.
