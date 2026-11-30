# CLAUDE.md — Megawaysonline.com

> Quick reference for Claude Code. Read `docs/REDEVELOPMENT-PLAN.md` first for scope/phases, then the relevant `docs/` file. This file is the rules-at-a-glance; the docs are authoritative. **All doc paths below live in `docs/`.**

---

## Project

Casino affiliate site (Megaways slots + casino reviews). WordPress → Astro rebuild — **LIVE on `megawaysonline.com` since 2026-07-14** (Vercel hosting; DNS + email stay on xneelo — never touch the mail/MX records). **Primary goal: zero SEO regression** — the GSC monitoring window ended ~2026-08-11 (owner sign-off of the launch gate still pending); current work is Phase 6 review rewrites + backfill (`docs/PROGRESS.md`).

### Stack
- **Astro 7.x** (static) + `@astrojs/vercel` adapter (v11 — keep the adapter major matched to Astro's; v8 is Astro-5-only and emits unanchored routes the patch script can't fix) — the adapter (plus `scripts/patch-vercel-redirects.mjs`, run by `npm run build`) is what makes the 47 redirects real HTTP 301s. Never remove either.
- **`@astrojs/markdown-remark` is a required dep:** Astro 7 defaults to the Sätteri Markdown processor; our `rehypeAccessibleTables` plugin (`astro.config.mjs`) needs the unified pipeline, and config load fails without it.
- **Tailwind CSS 4.x** via `@tailwindcss/vite` — config is CSS `@theme` tokens in `src/styles/global.css` (no JS config).
- **No JS framework** (Alpine removed 2026-11-30; **no Svelte either**). Interactivity = native HTML (`<dialog>`, `<details>`, popover) + small vanilla `<script>`s.
- **astro-icon** (Lucide, MDI, Phosphor). **MDX** content collections.

### Commands
```bash
npm run dev | build | preview
npx astro check
```

---

## Critical rules

1. **Canonical slugs + redirect.** One clean standard: slot `slug` = name, **no `-review`**; casino `slug` = bare name (route adds `-casino-review`). Typos fixed (`viking`, `spicy-meatballs`). Every differing legacy URL 301s to canonical in `docs/redirects.csv`. → `docs/ARCHITECTURE.md`, `docs/CONTENT-SCHEMAS.md`.
2. **Trailing slash always** (`trailingSlash: 'always'`).
3. **Flat slots:** `/online-slots/[slug]/`. Never nest under provider.
4. **Redirects never target an indexed URL.** Source: `docs/redirects.csv`. → `docs/ARCHITECTURE.md`.
5. **CSS before JS.** Use native HTML/CSS (`<details>`, popover, `:has()`, scroll-snap) before any script. New client JS requires a "CSS can't because…" justification, stays vanilla, and never adds a framework. → `docs/STYLING.md`.
6. **Reuse before building.** Check the component library before making anything new. One-offs stay inline. → `docs/COMPONENTS.md`.
7. **DRY, no creep.** The codebase should shrink in Phase 4, not grow.
8. **Affiliate links:** `rel="sponsored nofollow" target="_blank" referrerpolicy="no-referrer"`. → `docs/SEO-GUIDELINES.md`.
9. **YMYL accuracy.** Verify RTP/maxWin/volatility — never hallucinate gambling stats.
10. **No TS annotations inside Astro template expressions** (frontmatter fence only).
11. **Never name a component prop `slot`.** On a direct child of another component, Astro treats `slot={…}` as a named-slot assignment and silently drops the element (this cost slot pages their JSON-LD once). Use `slotData` etc.
12. **JSON-LD schema components render INSIDE layouts** (body is fine) — never before the layout tag, or they emit outside `<html>` and push the charset past 1024 bytes.
13. **Review rewrites follow `docs/REVIEW-PROTOCOL.md`** (slots) and **`docs/CASINO-REVIEW-PROTOCOL.md`** (casinos): never `AggregateRating` on a single editorial review; `sessions[]`/`changelog` entries are the ONLY honest `updatedDate` bumps; always click-verify a `demoUrl` loads the reviewed game; screenshots live in `screenshots/<slug>/`, press-kit images labelled `source='provider'`. Casino extras: verdict atom first, overall score = mean of categories, licence facts register-linked, casino `status` gates CTAs (dead brand = zero CTAs). Status-gate first: re-verify a casino's status first-hand before touching its review (BlueLeo + Casitsu `closed`, BitDreams `warning` — all as of 2026-07-21). BitDreams is owner-deprioritised: keep accurate, don't invest in promoting it. `affiliateLink` (tracked CTA link) and `website` (real domain, used for the schema entity) are different fields — never swap them.
14. **Verify UI across devices — measure, don't eyeball.** `node scripts/audit-responsive.mjs <path>` must report `PASS` (no horizontal overflow 320→1920, axe 0 critical/serious in both themes) before a layout change is done. **320px is the floor**; wide content (tables) scrolls in its own box, never the page; two-column blocks switch at `md` (768px), not `lg`. → `docs/STYLING.md §Responsive`, `docs/WORKFLOWS.md`.
15. **Icons are decorative by default** (`ui/Icon` emits `aria-hidden`); a `<dl>` or its wrapper `<div>` may contain ONLY `<dt>`/`<dd>`; new-tab links carry an sr-only notice. → `docs/STYLING.md §A11y`.

---

## Docs map

| Need | Read |
|---|---|
| Scope, phases, gates | `REDEVELOPMENT-PLAN.md` |
| Where we are | `PROGRESS.md` |
| URLs, routing, redirects, slug rule | `docs/ARCHITECTURE.md` |
| Rebuild content / Wayback / demo iframes | `docs/MIGRATION.md` |
| Meta, schema, sitemap, robots, E-E-A-T, AI | `docs/SEO-GUIDELINES.md` |
| Review rewrite laws, blueprints, conventions (slots) | `docs/REVIEW-PROTOCOL.md` |
| Casino review spec (landscape, laws, blueprint, strategy) | `docs/CASINO-REVIEW-PROTOCOL.md` |
| Collection frontmatter | `docs/CONTENT-SCHEMAS.md` |
| Component organisation | `docs/COMPONENTS.md` |
| Tokens, CSS-over-JS, a11y | `docs/STYLING.md` |
| Step-by-step tasks + checklists | `docs/WORKFLOWS.md` |
| Parity checklist (data) | `docs/indexed-urls.csv` |
| Redirect map (data) | `docs/redirects.csv` |

`docs/` is development-only and not deployed.

---

## For Claude Code

1. Check the relevant doc before starting; don't infer rules from memory.
2. Respect phase gates in `REDEVELOPMENT-PLAN.md` — don't jump ahead.
3. Verify every page against the checklist in `docs/WORKFLOWS.md`.
4. Update `PROGRESS.md` at the end of each session.
5. Terse, minimal, DRY output — match the project's no-creep standard.
