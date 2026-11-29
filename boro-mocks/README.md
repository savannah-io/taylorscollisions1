# boro-mocks — Boro Websites mock workspace

This folder is the single home for Boro Websites' free-mock work inside this
repository. It holds the per-business mock data (JSON) and the results file
Muse reads after each batch run.

It is **not** part of the live Taylor's Collision website. The live site lives
in the rest of this repo (Next.js 14 + React 18 + TypeScript + Tailwind CSS,
with three.js / @react-three/fiber for the 3D viewer, and Supabase).

## Hard rule

Mock work must never touch the live Taylor's site files — nothing in `src/`,
`public/`, or the root site configs (`next.config.*`, `package.json`,
`tailwind.config.*` at repo root) gets edited for a mock. All mock work stays
inside `boro-mocks/` and `mock-factory/`.

## How this folder relates to `mock-factory/`

A `mock-factory/` folder already exists at the repo root. That is the built
engine: the shared template, the render/batch scripts, its own `mocks/`
folder, the 3D asset stockpile (`assets-3d/`), the schema, and the Vercel
config for the mocks project.

`boro-mocks/` is the working shelf Ju asked for (Nov 29, 2026) so everything
mock-related is visible in one named place:

- `boro-mocks/mocks/<slug>.json` — one JSON per business. **The JSON is the
  single source of truth for that mock.**
- `boro-mocks/last-run.json` — the result of the most recent batch run.

If the batch script is run against `mock-factory/mocks/`, the JSON for a new
business is synced there before the run. Either way, the JSON is what gets
edited — never the rendered output.

## Architecture (approved by Ju, Nov 29, 2026)

- **NOT one codebase per mock.** There is ONE template/codebase (in
  `mock-factory/`) and ONE dedicated Vercel project for mocks — separate from
  the live Taylor's Collision site deployment.
- Each mock is a subpath page on that one project:
  `https://<mocks-project>.vercel.app/<slug>/` — e.g. `/tasties/`,
  `/joes-barber/`. Every mock gets its own name, colours, services, hero, and
  (when one fits) 3D model, so it feels unique to that business.
- Storage is trivial: one small JSON file plus one generated page per mock.
  Hundreds of live mock links are feasible; a batch redeploy counts as a
  single deployment.
- **The 3D does show.** Taylor's drag-to-rotate viewer renders in the hero
  when the JSON's `model3d` field names a free-licence Sketchfab stockpile
  model. When no model fits the business, the mock ships with the hero image
  alone — a wrong-trade model is never forced.
- Rendered HTML is **generated output**. It is never hand-edited. To change a
  mock, edit its JSON and re-run the batch; re-running a slug updates the
  same URL.

## The batch flow (Muse's loop)

1. Write the business's JSON to `mocks/<slug>.json` (real public details
   only — anything unknown stays `null`, never invented).
2. Run the one batch command: it validates every JSON, generates the pages,
   deploys the mocks project, and writes `last-run.json`.
3. Read `last-run.json` — per-slug status, live URL, and plain-word errors.
   One bad JSON never kills the batch; it is reported and the rest ship.
4. Verify each live link (mobile AND desktop views must both pass).
5. Write the mock link and status into the Master Tracker / Send Queue.
6. Send the approved DM with the link.

## Mock rules baked into every JSON

- Every mock page is labelled "Free mock concept by Boro Websites — not a
  live website" and is `noindex`.
- Forms are demo-only; no fake reviews, ratings, phone numbers, addresses,
  or hours — unknown fields stay `null` and the matching sections stay
  hidden.

## Generated output

Generated pages/output go to a `dist/` or `output/` folder (see
`.gitignore` in this folder). That output is disposable build product —
never commit hand edits to it, and never treat it as the source of truth.
The JSON files in `mocks/` are the source of truth.
