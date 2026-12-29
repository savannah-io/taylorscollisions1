# CLAUDE.md — mock-factory/

The Boro Websites mock factory: one JSON in `mocks/` becomes one static mock page at
`/<slug>/`. User-facing docs: `README-MOCK-FACTORY.md`. This file is for agents changing
the code.

## Hard rules (brief Part 4). Never weaken them.
- Demo forms only. No form `action`, `fetch`, API route, Supabase/email/SMS key or real
  endpoint, ever. The one third-party element allowed is the footer's Google Map iframe
  (CSP `frame-src` Google Maps only, Ju's call); `connect-src` stays `'self'`. Submitting shows the on-page demo message. The CSP (`form-action 'none'`,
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

## The template: Taylor's layout, elevated (Ju's call, 29 Nov 2026)
`src/components/tc/` keeps the section structure of the live Taylor's homepage, restyled in
the julienmcclanahan.com language (`/home/julien/apples/portfolio` is the reference): mono
labels, an italic serif accent, pill buttons, word-mask reveals, tilt cards, Lenis smooth
scroll, a dot+ring cursor. `src/components/stage/` is one fixed WebGL canvas: a dotted wave
field + a point cloud that morphs per section (`data-stage="<form>" data-tone="dark|light"` on
each section; `[data-stage-box]` pins a form to a box). Layering contract: section backgrounds
(z auto) → `.stage` (z 1) → content (`.z-content`, z 2). Never give a section element a
z-index, transform or opacity, or the canvas ends up above or below the wrong things.
Looks come from `config/vibes.json` (`"vibe"` in the JSON): fonts, label/button styling, corners,
paper and grounds. `site.mjs` resolves it into `site.style` (with `style.*` overrides and
`site.style.tones` per section). `SitePage.jsx` turns it into CSS variables. Every section is
`.sec-light|tint|dark|brand`, and components colour themselves only with the tone variables
(`text-fg`, `text-hl`, `.eyebrow`, `.card`, `.btn-cta-*`). Never hard-code white/ink text in a
section: it must read right on both grounds. Tone classes are built at runtime, so they're
safelisted in `tailwind.config.js`. Keep MUSE.md 4.4a in sync with vibes.json.
Logos are cleaned in `scripts/lib/logo.mjs` (background keyed out, luma measured). Data flow:
mock JSON → `scripts/lib/site.mjs` (defaults + theme + fonts) → `prepare.mjs` (assets) →
`SitePage.jsx`. framer-motion is pinned with motion-dom 12.9.1 (package.json overrides).

## Storefront: the `shop` block (`appeal-galore`, `yonder-country`)
A mock with a `shop` block is a storefront. Everything storefront-specific is gated on
`site.shop` and styled with the `.shop-*` classes at the end of `globals.css` (unlayered, so they
outrank Tailwind utilities on the same element: never set `display` there and expect `hidden` to win):
- `Hero.jsx` hands over to `ShopHero.jsx` (full-bleed image, `*starred*` headline words in the gold
  gradient, ruled stats strip, quick-view card). Same `hero.*` fields, no new JSON.
- `Header.jsx` swaps the info strip for the announcement bar (`announcement.hours`; phones show
  `announcement.mobilePill` + town) and adds the cart button with the live count.
- `ShopSection.jsx` (featured rail, filter pills, search, grid, product view, info, size guide,
  look strip, newsletter), `CartDrawer.jsx` (drawer, demo checkout, confirmation, phone cart bar)
  and `cart.js` (the client-side store). The shop sits on the dark ground on dark-ground vibes
  (`TONES.dark.shop` in `site.mjs`).
- Overlays render outside `.z-content` (it is a stacking context under the fixed header) and carry
  `data-lenis-prevent`. The stage figure is parked off-screen in the hero and the shop
  (`.shop-hero__stage`), so nothing moves behind the image or the products.
- Still a demo: no form `action`, no `fetch`; `shop.note` (demo prices) shows in the shop header and
  at checkout, "Concept photo" chips follow `products[].concept`, and Shop The Look links only
  non-concept photos to Instagram. Never loosen any of that.
- Optional per-mock switches, all off by default, and their keys reach the page data only when the
  JSON sets them (so a storefront that doesn't use them renders exactly as before): `shop.currency`
  (suffix on every price), `shop.shippingRates: "calculated"` (no demo shipping maths or
  free-shipping bar; the cart says "Calculated at checkout"), `shop.pickup` (ship / pick-up choice
  at checkout), `shop.unpriced` (label, note and button for pieces with `price: null`),
  `shop.labels`, `hero.stackOnPhones`, and per product `sizes: []` (no size picker), `priceText`,
  `priceNote`, `priceFrom`, `imageFit: "contain"` (studio shots on a mat) and `look`. Field notes
  are in `schema/site-schema.json`.
- A product with `price: null` is never addable: its card button opens the product view, which shows
  `shop.unpriced` instead of the add bar. Never let a null price reach the cart as $0.
- Never promise free shipping or a price the business has not published: use `shippingRates` and
  leave `price` null.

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

## Remote operation (GitHub Actions; scripts need no npm install, except the 3D bake)
- `mock-factory-check.yml` → `scripts/check.mjs --ci`: the "Validate mock JSON" check on every push.
- `mock-factory-status.yml` → `scripts/status-board.mjs --publish`: waits for the pushed commit
  to be live, then rewrites the pinned "📋 Mock factory — live status" issue ("Live status" check).
- `mock-factory-ops.yml` → `scripts/ops.mjs`: remove/rename mocks, stockpile add/fetch. Inputs
  arrive as env vars and are validated in the script; never interpolate them into shell. The
  stockpile tasks run `npm ci` first: `scripts/bake-points.mjs` (devDependencies @gltf-transform,
  meshoptimizer, draco3dgltf, fflate) turns a Sketchfab download into `assets-3d/points/<id>.bin`
  (BDP1 dot figure; format in that file and README §8b), and they commit only that .bin + INDEX.
  `scripts/render-points.mjs` draws figures as dots for QA. No GLB ships to visitors.

## Verify changes
- `npm run mocks:check`: validator only.
- `npm run mocks:batch -- --local --serve`: build, then preview at http://localhost:4173
  with production headers. Check phone (390px) AND desktop. Both are pass/fail.
- After editing the template, rebuild twice: output must be byte-identical (the build ID
  is a hash of the template code), and recolouring one JSON must change only that page.
