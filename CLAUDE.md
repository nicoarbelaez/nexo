# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

```bash
pnpm dev        # dev server
pnpm build      # production build
pnpm start      # production server
pnpm lint       # eslint
```

## Architecture

Invoice generation system: React component → HTML string → Puppeteer → PDF binary.

**Flow:**

1. `POST /api/pdf` receives `{ client, items[], total }` → `app/api/pdf/route.ts`
2. `pdf/render.ts` — `renderToStaticMarkup` on `InvoiceTemplate`, wraps in full HTML doc
3. `pdf/generate.ts` — Puppeteer launches headless Chromium, sets page content, exports A4 PDF
4. `/preview` route — renders same HTML via `<iframe srcDoc>` for fast visual iteration without PDF generation

**Key files:**

- `pdf/templates/invoice.tsx` — sole invoice template (inline styles, no Tailwind — runs server-side outside browser)
- `lib/env.ts` — `isProd` flag + `CHROMIUM_PATH` env var (required in prod; dev uses bundled Chromium)
- `@/*` path alias maps to repo root

**Env vars:**

- `CHROMIUM_PATH` — path to system Chromium binary (production only; e.g. `/usr/bin/chromium-browser`)

**Dev workflow:** Edit `pdf/templates/invoice.tsx`, view at `/preview` for instant feedback. Use `POST /api/pdf` only to verify final PDF output.

**Constraint:** Invoice template uses inline styles, not Tailwind — Tailwind CSS is unavailable inside `renderToStaticMarkup` output since no stylesheet is injected.
