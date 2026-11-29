# CLAUDE.md — mock-factory/

The Boro Websites mock factory: one JSON in `mocks/` becomes one static mock page at
`/<slug>/`. User-facing docs: `README-MOCK-FACTORY.md`. This file is for agents changing
the code.

## Hard rules (brief Part 4). Never weaken them.
- Demo forms only. No form `action`, `fetch`, API route, Supabase/email/SMS key or real
  endpoint, ever. Submitting shows the on-page demo message. The CSP (`form-action 'none'`,
  `connect-src 'self'`) in `src/lib/constants.js` and `vercel.json` must stay.
- Never render invented proof. Rating, reviews and gallery come only from JSON values;
  empty means the section is hidden.
- `MOCK_FOOTER_LINE` and the noindex meta/header stay hard-coded. `scripts/finish.mjs`
  removes any page that lacks them.
- No Taylor's Collision data in the template or in any mock except `mocks/taylors.json`.
- Never put `lead` or `_meta` content on a page.
- 3D models: Sketchfab CC0 or CC-BY 4.0 free downloads only, attribution kept (footer
  credits). Add models via `npm run stockpile:add`, which enforces this.
- Don't modify anything outside `mock-factory/` (the live Taylor's site), except
  `.github/workflows/mock-factory-*.yml` (check / live status / ops).
- Muse operates this remotely, via GitHub only (`MUSE.md`). Any change to commands, file
  paths, check names or ops tasks must be reflected in `MUSE.md` and the README.

## The template is Taylor's Collision, ported 1:1
`src/components/tc/` is the live Taylor's homepage (`../src/app/page.tsx` and its components),
converted to JSX with every hard-coded value read from the mock JSON. `src/app/globals.css`
is Taylor's `globals.css` with sky-blue literals swapped for theme variables (`--p-50…950`,
`--hero-bg`, `--deep-bg`); theme `sky-navy` reproduces it exactly. Keep markup and classes
faithful to Taylor's — compare against https://www.taylorscollision.com at 390px and 1440px.
Data flow: mock JSON → `scripts/lib/site.mjs` (defaults + theme + fonts) → `prepare.mjs`
(assets) → `SitePage.jsx`. framer-motion is pinned with motion-dom 12.9.1 (package.json
overrides), the same as the live site.

## Starter, presets, placeholders
`mocks/starter.json` is the template every mock is copied from (placeholders, live at /starter/).
`scripts/lib/validate.mjs` PLACEHOLDER_RE: on non-starter mocks, placeholders in essential fields
are errors; elsewhere they are nulled (hidden) with a warning. `starter-<preset>` previews are
generated virtually from starter.json for every preset in `config/themes.json` (aliases map colour
words). Keep RESEARCH-PROMPT.md + MUSE.md in sync with any field change.

## Keep it JavaScript
The repo-root `tsconfig.json` includes `**/*.ts(x)`, so any TypeScript file here would be
type-checked by Taylor's production build. Write `.js`/`.jsx`/`.mjs` only.

## How it works
`npm run build` = `scripts/prepare.mjs` (validate every JSON with the zero-dependency
`scripts/lib/validate.mjs`, optimise images with sharp, build the per-mock theme with
`scripts/lib/theme.mjs`, write `.mockdata/`) → `next build` (static export to `out/`)
→ `scripts/finish.mjs` (safety audit, `out/_report.json`, `out/_links.txt`).
Bad JSON is skipped and reported, never fatal. Vercel (Root Directory = `mock-factory`)
runs the same build on every push to `main`.

## Remote operation (GitHub Actions; scripts need no npm install)
- `mock-factory-check.yml` → `scripts/check.mjs --ci`: the "Validate mock JSON" check on every push.
- `mock-factory-status.yml` → `scripts/status-board.mjs --publish`: waits for the pushed commit
  to be live, then rewrites the pinned "📋 Mock factory — live status" issue ("Live status" check).
- `mock-factory-ops.yml` → `scripts/ops.mjs`: remove/rename mocks, stockpile add/fetch. Inputs
  arrive as env vars and are validated in the script; never interpolate them into shell.

## Verify changes
- `npm run mocks:check`: validator only.
- `npm run mocks:batch -- --local --serve`: build, then preview at http://localhost:4173
  with production headers. Check phone (390px) AND desktop. Both are pass/fail.
- After editing the template, rebuild twice: output must be byte-identical (the build ID
  is a hash of the template code), and recolouring one JSON must change only that page.
