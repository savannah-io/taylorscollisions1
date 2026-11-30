# Boro Websites — Mock Factory

One JSON file per prospect → one live mock homepage at `https://<mocks-domain>/<slug>/`.
Swapping a business = swapping a JSON. No code changes, ever.

Everything lives in this `mock-factory/` folder. The Taylor's Collision site outside
it is untouched.

---

## 1. Muse: the whole job, start to finish

> **Muse — your full operating manual is [`MUSE.md`](MUSE.md).** It covers seeing the status,
> every kind of change with the exact API call, ops tasks, troubleshooting, and the error → fix
> table. You can do everything remotely through GitHub; no terminal needed.

**GitHub `main` is the live site.** Whatever is in `mock-factory/mocks/` on `main` is what's
live, 1–3 minutes after it lands. Pushing *is* publishing.

**See what's going on:** the pinned issue **"📋 Mock factory — live status"** lists every live
link, anything broken and why, deploy state, and the 3D stockpile. It's rebuilt automatically
after every change and every 6 hours.

### Make or update a mock

1. **Research** the business with `RESEARCH-PROMPT.md`, then **copy** `mock-factory/mocks/starter.json`
   (the starter template, live at https://boro-mocks.vercel.app/starter/) to `mock-factory/mocks/<slug>.json`.
   `<slug>` is the business name in lowercase with hyphens, e.g. `eclipse-studio`; it must match
   the `"slug"` inside.
2. **Fill it in** from the lead's real, public data (§4). Anything you don't know is `null`
   (or `[]` for lists). Never invent services, reviews, ratings or photos.
3. **Optional hero image:** generate it with the §8 formula, push it to
   `mock-factory/generated/<slug>-hero.webp` **first**, and set
   `"heroImage": "generated/<slug>-hero.webp"`.
4. **Push to `main`.** That's the deploy.
5. **About 30 seconds later**, the commit gets the check **"Validate mock JSON"**. If it's ✗, its
   annotations name each file, field and fix in plain English. Fix and push again.
6. **1–3 minutes later**, the check **"Live status"** turns ✓ once your commit is live. The status
   board and `https://<mocks-domain>/_links.txt` then list `slug → link`.
7. **Log it:** copy the line into the Master Tracker (Outreach Tracker → mock-link column).
8. **Send:** Ju's policy (2026-11-29) is **auto-send after checklist**. Muse sends the Step 2
   message itself once the mock passes the pre-send checklist in `MUSE.md` Part 6. A mock with
   `_meta.doNotSend` is never sent.

**Results file to verify before sending:** `https://boro-mocks.vercel.app/_report.json` (per mock:
`status`, `url`, `doNotSend`, `errors`, `warnings`, and the live `commit`), plus `/_links.txt`.

One bad JSON never blocks the others: it's skipped and reported, and every other mock still goes
live.

### One-call operations (no terminal): the "Mock factory — ops" workflow

Run it from the Actions tab or with one API call (`MUSE.md` §3):
`status` · `validate` · `remove-mock` (takedown) · `rename-mock` · `stockpile-add` (licence-checked)
· `stockpile-fetch` (bake 3D dot figures). It commits for you, waits until the change is live, and
refreshes the board.

### If you have a shell instead

```bash
cd mock-factory
npm install                               # once
npm run mocks:check                       # validate only (instant, no build)
npm run mock -- mocks/<slug>.json         # build + publish ONE mock, print its link
npm run mocks:batch                       # build + publish EVERY mock, print all links
npm run mock:remove -- <slug>             # takedown
```

---

## 2. One-time setup (Ju, about 5 minutes)

1. **Vercel → Add New → Project → Import** `savannah-io/taylorscollisions1`.
   - Project name: `boro-mocks` (or any name; it becomes the domain).
   - **Root Directory: `mock-factory`** ← the important part.
   - Leave framework, build and output settings alone (`vercel.json` sets them).
   - Deploy.
2. ✅ **Done 2026-11-29:** project `boro-mocks` exists (Root Directory `mock-factory`, Node 22,
   Standard protection); live at **https://boro-mocks.vercel.app**, and `baseUrl` is set. If you
   ever recreate it, copy the project's production domain into `config/site.json` → `"baseUrl"`
   and push. The live build detects its own domain
   anyway; this setting is for local commands and for Muse.
3. In the **mocks** project, under Settings → Build and Deployment → Root Directory, turn on
   *"Skip deployments when there are no changes to the root directory"*.
4. *(Recommended)* In the **Taylor's** project, set Settings → Git → **Ignored Build
   Step** to:
   ```
   git diff HEAD^ HEAD --quiet -- . ':(exclude)mock-factory'
   ```
   Mock pushes then don't rebuild taylorscollision.com. It's a dashboard setting; no code
   changes.
5. Keep **Deployment Protection = Standard** (the default). Old per-deployment URLs then
   need a Vercel login, so a taken-down mock can't be reached through an old link.
6. **3D models:** create a free Sketchfab account → Settings → Password & API → copy the API
   token → in GitHub, go to **Settings → Secrets and variables → Actions → New repository
   secret**, named `SKETCHFAB_API_TOKEN`. The bank's figures are already baked and committed;
   the secret is only needed to add new ones (ops `stockpile-add` / `stockpile-fetch`).
7. **Muse's access:** Muse's GitHub App (or token) needs, on this repo: Contents read & write,
   Actions read & write, Issues read, Checks read, Commit statuses read, Metadata read.
8. **Point Muse at its manual:** "Your operating manual is `mock-factory/MUSE.md` in
   savannah-io/taylorscollisions1. Start each session with the pinned issue
   '📋 Mock factory — live status'."

Until step 6 is done, Muse can use every figure already in the bank but can't add new ones.

---

## 3. The two commands (local)

| Command | What it does |
|---|---|
| `npm run mocks:batch` | Validates every `mocks/*.json` → builds one static page per valid JSON → safety audit → commits **only** `mocks/ generated/ assets-3d/ config/` and pushes to `main` → waits until Vercel serves that commit → prints `slug → link` for each. |
| `npm run mock -- mocks/<slug>.json` | Same, focused on one file. If that file has errors, it stops before building and publishes nothing. |

Also: `npm run mocks:status` prints the status board (what's in the repo vs what's live) in your
terminal.

Flags for either command: `--local` (build and audit only, no publish), `--serve` (preview
at `http://localhost:4173` with the real production headers), `--no-wait`.

Example output (the list goes straight into the Tracker):

```
eclipse-studio → https://boro-mocks.vercel.app/eclipse-studio/
cargo-mercantile → https://boro-mocks.vercel.app/cargo-mercantile/
```

A batch of 10 builds in about 15 seconds locally; Vercel then takes 1–2 minutes.

---

## 4. The JSON contract

**Every mock is the Taylor's Collision homepage design, rebuilt from one JSON file.** The JSON
sets the words, images, colours, fonts and which sections show; the code never changes per
prospect.

- **Full reference with every field:** `MUSE.md` Part 4 (page anatomy, field tables, colours,
  fonts, logo, hero image/video, icons, sections, quick switches).
- **Every field filled in:** `mocks/taylors.json`, which reproduces taylorscollision.com. Compare it
  with https://boro-mocks.vercel.app/taylors/.
- **Starter template:** `mocks/starter.json`, which is Taylor's design with placeholder info (Your Company,
  (000) 000-0000, info@yourcompany.com…), live at https://boro-mocks.vercel.app/starter/. Copy it for every new
  mock. Placeholders left in essential fields stop the build; anywhere else they're hidden
  automatically, so a prospect never sees placeholder info.
- **Research prompt:** `RESEARCH-PROMPT.md`. Muse runs it per lead to find everything public: contact
  details, hours, services, starter copy, logo, colours, photos, real reviews and claims.
- **Colours:** `"theme": "red"`. Colour words: sky, blue, navy, teal, green, gold, boro, orange, red,
  burgundy, pink, purple, brown, charcoal (yellow → gold, maroon → burgundy…). Each one is previewed
  live at `https://boro-mocks.vercel.app/starter-<colour>/`.
- **Editor validation:** `schema/site-schema.json` (each sample points to it with `"$schema"`).

**Rule for every field:** `null`/missing = smart default · `false` = hide · `[]` = none. Claims
(`hero.stats`, `process`, `guarantee`, `rating`, `reviews`) appear only when provided, and only
from real, sourced facts.

A minimal mock needs only the core fields; everything else defaults from its trade:

```jsonc
{
  "slug": "eclipse-studio",                 // = file name, becomes /eclipse-studio/
  "businessName": "Eclipse Studio",
  "trade": "Nail studio",                   // → trade defaults: buttons, theme, form fields, icons
  "town": "Statesboro, GA",
  "headline": "Nails that get booked, not just liked",
  "services": [ { "name": "Acrylic Sets", "blurb": "Full sets from $45." }, … 3–6 real ones ],

  // optional — the main levers:
  "theme": "purple",                        // ONE colour word (or { "primary", "dark" })
  "fonts": { "display": "DM Serif Display", "body": "DM Sans" },
  "logo": "generated/eclipse-studio-logo.png",
  "hero": { "background": { "desktop": "generated/eclipse-studio-hero.webp",
                            "mobile":  "generated/eclipse-studio-hero-mobile.webp",
                            "video":   null, "videoMobile": null } },
  "model3d": "nail-polish",
  "phone": null, "address": "840 Buckhead Dr, Suite E, Statesboro, GA 30458", "hours": null
}
```

The old flat fields still work: `colors` → `theme`, `heroImage` → `hero.background.desktop`,
`logoUrl` → `logo`, `subHeadline` → `hero.subheadline`, `whyUs` → guarantee badges.

**Validation:** errors mean the file is skipped; warnings mean it's built and something fell back.

| Problem | Result |
|---|---|
| Not valid JSON, a required field missing, fewer than 3 services, bad or duplicate slug | **Error**: skipped, with a plain-English reason |
| `rating` / `reviewCount` not a real number, leftover `REPLACE…`, Taylor's details in another mock | **Error** |
| Misspelled field, including inside blocks (`hero.subHeadline`) | Warning: "did you mean `hero.subheadline`?" |
| Unknown theme, font or icon; too-light colour; missing image/video file; video over 15 MB | Warning + safe fallback |

Files starting with `_` are never built. `starter-<colour>` pages are generated from `starter.json` on
every build; they're previews, not files.

---

## 5. What a mock page contains

Taylor's homepage layout, elevated with a 3D stage (the julienmcclanahan.com language),
top to bottom:

1. Info strip (desktop) + floating glass nav; the logo's background is removed automatically
2. Hero: 3-line headline (italic accent line), buttons, stats, and the business's 3D model as a
   cloud of dots (image/video background optional)
3. CTA band with a ring of dots orbiting the title
4. Dark "how it works" with a helix (if given)
5. **Demo** booking calendar beside a calendar drawn in dots
6. Guarantee badges + certifications (if given)
7. Services: tilt cards in a bento grid, lattice of dots
8. Gallery (their own photos), rippling dot sheet
9. Reviews (if real), star of dots
10. Footer: closing CTA, their name spelled in dots, details + the mandatory mock line

**One word sets the look:** `"vibe"` (config/vibes.json) picks fonts, buttons, corners, light or
dark grounds and a default colour: `soft-luxe` (beauty), `editorial` (luxury), `bold` (trades),
`clean` (professional), `warm` (food), `street` (barbers/gyms), `studio` (tech/creative). Previews:
`/starter-<vibe>/`. `"theme"` sets the colour (`/starter-<colour>/`).

Behind everything: one fixed WebGL canvas (`src/components/stage/`) with a dotted wave field
and the point cloud that re-forms per section. Sections can be reordered or hidden with
`sections`; the dots, waves, smooth scroll, grain and cursor ring are switched with `effects`.

---

## 6. Where the mock links get logged

| Where | What |
|---|---|
| Terminal output of `mocks:batch` / `mock` | `slug → link` list, ready to paste |
| `https://<mocks-domain>/_links.txt` | The same list, from the live deploy, plus anything not live and why |
| `https://<mocks-domain>/_report.json` | Per mock: `status` (`live`/`error`), `url`, `errors`, `warnings`, and the `commit` that's live |
| Pinned GitHub issue **"📋 Mock factory — live status"** | Everything above plus deploy state and the stockpile, rebuilt after every change and every 6 h |
| Check runs on each commit | **"Validate mock JSON"** (about 30 s) and **"Live status"** (✓ once that commit is live) |
| **Master Tracker → Outreach Tracker → mock-link column** | Where Muse records each link (the system of record) |
| Master Tracker → stockpile-gap notes | Write `stockpile gap: <trade>` whenever `model3d` had to be `null` |

The site's root page deliberately lists nothing, so prospects can't browse each other.

---

## 7. Takedown (Part 4, rule 5)

**By GitHub, one call:** run the **Mock factory — ops** workflow with task `remove-mock` and the
slug. **Or** delete `mock-factory/mocks/<slug>.json` plus any `mock-factory/generated/<slug>-*`
files on `main` and push. Vercel redeploys and `/<slug>/` returns the "This mock isn't
available" page.

**By command:** `cd mock-factory && npm run mock:remove -- <slug>`, which deletes those
files, publishes, and waits for the deploy.

Old per-deployment URLs require a Vercel login under Standard Deployment Protection, so
they aren't public. For a full purge, also delete old deployments in the Vercel
dashboard.

---

## 8. The Taylor's-style hero: 3D stockpile + generated hero images (Part 5B)

### 8a. Hero background: image and/or video (Muse makes them at mock time)

Prompt formula for the image, word for word:
> "Wide hero background for a [trade] business website, [their main service in action, e.g. 'a nail tech finishing a gel manicure, close-up hands'], dramatic lighting like a high-end auto shop site, dark rich tones with [prospect's primary color] accents, clean uncluttered space on the left third for headline text, photorealistic, no text, no logos, no signage, no people's faces in focus."

| Slot | Spec |
|---|---|
| `hero.background.desktop` | Wide, ~1920×1080, `.webp`/`.jpg`/`.png` |
| `hero.background.mobile` | Tall, ~1080×1920 (falls back to the desktop image) |
| `hero.background.video` / `videoMobile` | `.mp4`/`.webm`, ≤15 MB, ~10 s loop, no sound. Each device downloads only its own clip; the image shows until it plays |

Save the files in `generated/<slug>-…` and reference them from the JSON. Missing or broken
files fall back to the dark theme-coloured hero, so a mock never blocks on its media. Never
text in the image, never a fake storefront presented as theirs, never faces in focus.

### 8b. 3D stockpile: the dot figures (`assets-3d/`)

The hero draws the business's object as a cloud of dots. Each object is a **dot figure**: a
small pre-baked file `assets-3d/points/<id>.bin` (40,000 dots, about 350 KB). The page
downloads only that file, never a 3D model. `assets-3d/INDEX.json` lists every figure with its
trade, keywords, Sketchfab source, licence and credit line, and a `view` (which side faces the
visitor). The full table of figures is in `MUSE.md` Part 5.1.

**Picking one.** It must read **instantly** as their trade at phone size. If nothing fits,
set `"model3d": null` and log `stockpile gap: <trade>` in the Tracker. Never force a
wrong-trade model. `npm run mocks:check` suggests ids whose `matchKeywords` match the mock's
`trade`.

**Licence rules (non-negotiable).** Only free-download Sketchfab models licensed **CC0** or
**CC-BY 4.0**, both of which allow commercial use. Never a paid, NonCommercial (NC), NoDerivatives (ND),
ShareAlike, Editorial or view-only model, and nothing branded (logos, trademarked product shapes,
game/film characters). Models over 300,000 faces are refused. Never strip attribution: for CC-BY
models the page footer automatically shows `attributionText` as a small "3D model:" credit line.

**Adding a figure (no terminal):** run the **Mock factory — ops** workflow with task
`stockpile-add` (`sketchfab_url`, `model_id`, `trade`, `match`). It re-checks the licence,
downloads the model into a temporary folder, bakes the dots, and commits **only**
`assets-3d/points/<id>.bin` and the INDEX entry. It needs the `SKETCHFAB_API_TOKEN` repo secret
(see §2 step 6); without it the entry is added but not baked, and task `stockpile-fetch` bakes
it later.

**Adding one from a shell:**

```bash
cd mock-factory && npm ci          # the bake tools are devDependencies
npm run stockpile:add -- https://sketchfab.com/3d-models/<name>-<uid> --id barber-pole --trade "salon/beauty — barber" --match "barber,barbershop" [--rotation-y 35]
SKETCHFAB_API_TOKEN=<token> npm run stockpile:fetch -- --id barber-pole
node scripts/render-points.mjs barber-pole --out /tmp/barber-pole.png   # look at it before you commit
```

`stockpile:fetch` bakes every figure whose `.bin` is missing (`--id <id> --force` re-bakes one).
Downloads go to a temp folder and are deleted; no GLB is ever committed for a new figure.
A few older entries still have a GLB in `assets-3d/models/` (`file`); they are baked from it
without a download.

**The tools.**
- `scripts/bake-points.mjs <model.glb|.gltf|.zip> --id <id>`: the baker. Reads the model
  (meshopt, Draco and quantized geometry are all decoded), applies every node transform, skips
  hidden parts, spreads 40,000 dots over the surface by area with their surface normals, centres
  the figure and scales its largest side to 3.4. The id seeds the random numbers, so a re-bake
  is byte-identical. `--list` prints every part; `--exclude "<regex>"` drops parts (ground
  planes, backdrops); `--only "<regex>"` keeps one item of a pack; `--rotate "x,y,z"` stands up a
  model stored lying down. Put those in the entry's `bake` field so re-bakes repeat them.
- `scripts/render-points.mjs`: draws figures as dots for checking by eye.
  `<id>` → one PNG; `--sheet out.png` → a contact sheet (two angles per figure);
  `--turn out.png --ids a,b` → eight angles each, to choose `view.rotationY`.

**The file format** (`BDP1`, little-endian): `"BDP1"` · uint32 n · float32 w · float32 h ·
int16 positions[n×3] (value = round(v / 2 × 32767)) · int8 normals[n×3] (round(n × 127)).
`w` = the widest the figure gets while turning about Y, `h` = its height. Dots are in random
order, so the first 16,000 are an even sample (phones read only those). The INDEX `view`
(`rotationY` in degrees, optional `scale`, `yOffset`) is applied by the page, not baked in.

---

## 9. Muse's loop (Part 6, verbatim)

Muse's loop, per prospect, with no Ju involvement until the sending step:
- Lead is pitchable (already website-checked, logged in the Master Tracker).
- Ju approves outreach Step 1 (observation + question, no offer). Nothing in this system sends anything.
- Prospect replies / Ju says "mock them": Muse fills one JSON from the lead's real data (name, trade, town, phone, address, hours, their actual services from their public pages, their real rating only if verified), picks their brand-ish colors, picks their 3D model from the stockpile (model3d, or notes a stockpile gap), generates their hero background image with the Part 5B prompt formula, writes mocks/<slug>.json.
- Muse runs npm run mocks:batch, gets the link, logs it in the Tracker, and gives Ju the link + the Step 2 message draft (from the locked playbook: lead with their reason, then "I made you a free mock: ", then the $450 build, $225 deposit, only after they reply).
- Ju approves, Ju sends (or approves Muse sending on that one message).
- On deposit paid (live Stripe link): the same codebase becomes the real site — copy their JSON to the client config, full build-out per the $450 spec, point their domain. The mock is the starting point, not a throwaway. Note this path in the README; do not build it in this task.

Phrase mapping for Muse: Ju says "mock [business]" → steps 3–5. Ju says "mock the new leads" → steps 3–5 for every un-contacted pitchable lead in the Tracker's Hourly Leads tab, batch of up to 10. Ju says "kill the mock for [business]" → Part 4 rule 5 takedown.

> **Send policy update (Ju, 2026-11-29):** steps 4–5 now run as **auto-send after checklist**.
> Muse sends the Step 2 message itself once the mock passes `MUSE.md` Part 6. Mocks marked
> `_meta.doNotSend` are never sent; all five samples and Tasties are marked.
>
> **Step 4 by GitHub push:** "Muse runs npm run mocks:batch" can equally be "Muse pushes
> the JSON to `main`". It's the same pipeline, and the link comes from `/_links.txt` (§1).
> For a batch of up to 10, push them all together (one commit is fine); one bad file
> doesn't block the rest.

---

## 10. Safety rules (Part 4) and how each is enforced

| Rule | Enforcement |
|---|---|
| Demo forms only | The form has no `action`, no `fetch` and no keys; submitting only shows *"This is a mock concept — Nothing was sent."* On top of that, every page carries a Content-Security-Policy with `form-action 'none'` and `connect-src 'self'`, so the browser itself refuses to send form data anywhere. Verified: 0 network requests on submit. |
| No fabricated proof | Trust line, reviews and gallery render only from real JSON values. Hero fallback is an abstract pattern, never a stock photo. Template placeholders are rejected. |
| Mock labelling | The footer line *"Free mock concept by Boro Websites — not a live website."* is hard-coded (`src/lib/constants.js`), not configurable. `noindex, nofollow` meta on every page, plus an `X-Robots-Tag` header (`vercel.json`). |
| No Taylor's data leaks | The validator rejects Taylor's phone, address, email or name in any other mock. After the build, `scripts/finish.mjs` audits every page and **removes** any that fails (missing footer line, missing noindex or CSP, a real form action, Taylor's data) before deploy. |
| Easy takedown | §7 |

Also: `lead` and `_meta` never reach a page, and the site root lists nothing.

---

## 11. Defaults by trade

`config/trade-defaults.json` gives every trade its own defaults, used only when a mock leaves
that field `null`:

- button text and where it scrolls
- services and form headings
- starting colour theme
- the CTA-band headline (Taylor's "Ready To Get / Your Car Fixed?" adapted per trade)
- the booking form's extra field (Taylor's "Vehicle" → "Boat / engine", "Party size"…)
- service icons

| Trade | Main button | Theme preset |
|---|---|---|
| Auto | "Schedule Estimate" | `sky-navy` |
| Marine | "Get a Quote" | `aqua-deep` |
| Salon/beauty | "Book Now" | `pink-plum` |
| Food | "See the Menu" | `copper-espresso` |
| Contractor | "Get a Free Estimate" | `amber-charcoal` |
| Cleaning | "Get a Free Quote" | `teal-navy` |
| Fitness | "Book a Session" | `red-black` |
| Retail | "Visit Us Today" | `orange-slate` |
| Default | "Contact Us" | `gold-navy` |

To add a trade, copy an entry and change its `match` keywords. The first match wins, so keep
specific trades above `retail`.

---

## 12. Paid-site conversion (note only, not built)

When a deposit is paid, this same codebase becomes the client's real site:
1. Copy their mock JSON into a client config.
2. Do the full $450 build-out: real form backend (only then), real photos and content.
   **Remove** the mock footer line, the noindex tags and the demo form.
3. Point their domain at it.

Do this in a separate client project, never by editing the shared mock template, so
every other mock stays a labelled demo.

---

## 13. Hosting note

Vercel's free **Hobby** plan is for non-commercial use only; mocks for a business count as
commercial. If the account is on Hobby, consider Vercel Pro. The build output (`out/`) is
plain static files plus headers, so it moves easily to any static host with
custom-header support.

---

## 14. File map

```
mock-factory/
  mocks/                 one JSON per prospect + starter.json (the template every mock is copied from)
  RESEARCH-PROMPT.md     the research prompt Muse runs for every lead
  generated/             hero images / logos / photos Muse saves (<slug>-hero.webp …)
  assets-3d/INDEX.json   licence-checked 3D stockpile; points/<id>.bin = the baked dot figures
  config/themes.json     colour presets (one "theme" setting recolours a whole mock)
  config/fonts.json      the self-hosted fonts a mock can choose
  config/site.json       baseUrl, deploy branch, Boro defaults
  config/trade-defaults.json  per-trade defaults: buttons, theme, form fields, icons (Muse edits this)
  schema/site-schema.json the JSON contract (business-schema.json = Muse's original, kept for reference)
  scripts/               check · prepare · finish · batch · remove · serve · status-board · ops · stockpile-* · bake-points · render-points
  MUSE.md                Muse's remote operating manual (start here)
  src/components/tc/     the template sections (Taylor's layout, elevated)
  src/components/stage/  the 3D stage: point cloud forms, wave field, GLB → dots
                         (Next.js 14 static export, Tailwind, framer-motion, react-three-fiber)
  vercel.json            build settings + noindex/CSP headers
```
