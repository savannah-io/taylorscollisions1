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

1. **Copy** `mock-factory/mocks/_TEMPLATE.json` to `mock-factory/mocks/<slug>.json`.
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
· `stockpile-fetch` (download 3D models). It commits for you, waits until the change is live, and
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
   secret**, named `SKETCHFAB_API_TOKEN`. Then run the ops workflow with task `stockpile-fetch`
   once.
7. **Muse's access:** Muse's GitHub App (or token) needs, on this repo: Contents read & write,
   Actions read & write, Issues read, Checks read, Commit statuses read, Metadata read.
8. **Point Muse at its manual:** "Your operating manual is `mock-factory/MUSE.md` in
   savannah-io/taylorscollisions1. Start each session with the pinned issue
   '📋 Mock factory — live status'."

Until step 6 is done, mocks show without the 3D model. That's not an error.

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

The full schema is `schema/business-schema.json`. Each sample file points at it with
`"$schema"`, so editors validate as you type. Here is a fully commented example.
**The comments are for reading only; real JSON can't contain comments.**

```jsonc
{
  "$schema": "../schema/business-schema.json",   // optional; enables editor checks

  // ---- REQUIRED ----
  "slug": "eclipse-studio",          // lowercase-hyphens; = file name; becomes /eclipse-studio/
  "businessName": "Eclipse Studio",  // exactly as the business writes it; shown as the text wordmark
  "trade": "Nail studio",            // free text; picks the CTA default (config/trade-defaults.json)
  "town": "Statesboro, GA",          // "City, ST". Only the state known? Use that, note it in _meta.fieldGaps
  "headline": "Nails that get booked, not just liked",  // your copy, grounded in their words; ≤ ~45 chars reads best; last word gets the accent colour
  "services": [                      // 3–6 of their REAL services (from their public pages). More than 6? The first 6 are shown
    { "name": "Acrylic Sets", "blurb": "Full sets from $45; fill-ins $40." },
    { "name": "Manicures",    "blurb": "Regular $20 · gel $35." },
    { "name": "Pedicures",    "blurb": "Five levels, from $28 to $68." }
  ],

  // ---- OPTIONAL: null / [] = section hidden or default used. Never invented ----
  "subHeadline": "Custom nail artistry in Statesboro.",  // null = no sub-headline
  "phone": "(912) 555-0100",         // public BUSINESS phone → click-to-call everywhere. null = no call buttons
  "email": "studio@example.com",     // public business email only. Never a guessed personal one
  "address": "840 Buckhead Dr, Suite E, Statesboro, GA 30458",  // null = not shown (town still shown)
  "hours": "Tue–Sat 9–6",            // as published. null = "Call for hours"
  "whyUs": ["Walk-ins welcome", "Licensed techs", "Online booking"],  // 3 TRUE points; null = Boro defaults (they describe the site, not the business)
  "about": "2–3 factual sentences from public sources.",  // null = About section hidden
  "rating": 4.8,                     // REAL verified Google rating only (0–5). null = trust line hidden
  "reviewCount": 37,                 // REAL count only. Shown as "37+ reviews". null = hidden
  "reviews": [                       // REAL review text only. [] = Reviews section hidden
    "Plain text works…",
    { "text": "…or text with an author", "author": "Jordan P." }
  ],
  "heroImage": "generated/eclipse-studio-hero.webp",  // §8. null or missing file = theme-colour hero (never blocks)
  "model3d": "nail-polish",          // a stockpile id (assets-3d/INDEX.json) that reads instantly as their trade, or null
  "model3dTrade": "salon/beauty — nails",  // note for the tracker; not rendered
  "colors": { "primary": "#A38EC7", "accent": "#CEA9E3" },  // their brand-ish hexes; null = Boro navy #001344 + gold #B9832D; either one alone is fine
  "ctaText": "Book an appointment",  // null = trade default
  "logoUrl": "generated/eclipse-studio-logo.png",  // their logo saved in generated/ (not a web link); null = text wordmark
  "imageUrls": ["generated/eclipse-studio-1.webp"],  // THEIR business photos only, saved in generated/. Never a headshot. [] = no gallery

  // ---- IGNORED BY THE PAGE (your provenance) ----
  "lead": { "platform": "Instagram", "askerHandle": "@…", "askQuote": "…", "sourcePostUrl": "…", "postDate": "2026-09-26", "tier": 1 },
  "_meta": { "builtFrom": ["…"], "fieldGaps": ["phone: not public — null"] }
}
```

**Validation rules.** Errors mean the file is skipped; warnings mean it's built and
something was ignored.

| Problem | Result |
|---|---|
| Not valid JSON, a required field missing, fewer than 3 services, bad slug, duplicate slug | **Error**: skipped, with a plain-English reason |
| `rating` / `reviewCount` isn't a real number (e.g. `"4.8 stars"`) | **Error**: never guessed |
| Leftover `REPLACE…` text copied from the template | **Error** |
| Taylor's Collision phone, address, email or name in any mock except `taylors.json` | **Error** |
| Misspelled field (`subheadline`) | Warning: "did you mean `subHeadline`?" |
| Bad colour hex, missing hero/logo file, unknown or undownloaded `model3d`, a web link where a file is expected | Warning + safe fallback |

Files starting with `_` (like `_TEMPLATE.json`) are never built.

---

## 5. What a mock page contains

Top bar (text wordmark, click-to-call, CTA) → hero (hero image or theme-colour pattern,
headline, sub-headline, Call + CTA buttons, trust line **only if** `rating` is set,
drag-to-rotate 3D model **only if** `model3d` is set and downloaded) → services grid →
why-us strip → about (if any) → gallery (if any) → reviews (**only if** real reviews) →
3-step **demo** quote form → footer (phone, email, address, hours, service area, 3D
credits, mock line) → a sticky Call / CTA bar on phones.

Without a 3D model or hero image, the desktop hero shows a glass panel listing their
first services, town and hours. It's built only from their JSON.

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

### 8a. Hero background image (Muse generates it at mock time)

Prompt formula, word for word:

> "Wide hero background for a [trade] business website, [their main service in action, e.g. 'a nail tech finishing a gel manicure, close-up hands'], dramatic lighting like a high-end auto shop site, dark rich tones with [prospect's primary color] accents, clean uncluttered space on the left third for headline text, photorealistic, no text, no logos, no signage, no people's faces in focus."

- Landscape, about **1920×1080**. `.webp` preferred; `.jpg`, `.png` and `.avif` are accepted.
  The build makes 1920px and 960px (phone) WebP versions itself.
- Save as `generated/<slug>-hero.webp` and set `"heroImage": "generated/<slug>-hero.webp"`.
- Never text in the image, never a fake storefront presented as theirs, never faces in focus.
- Missing or broken image: the theme-colour hero is used. A mock never blocks on its image.

### 8b. 3D stockpile (`assets-3d/`)

`assets-3d/INDEX.json` lists every model: `{ id, trade, sketchfabUrl, author, licence,
attributionText, file, … }`. Current ids:

| id | Trade | Model (author) |
|---|---|---|
| `auto-sedan`, `auto-sedan-classic` | auto / auto repair | Kiri '86 · Fairheaven LT '80 (Daniel Zhabotinsky) |
| `marine-bass-boat`, `marine-motorboat`, `marine-yacht` | marine / boat | BoatUS Foundation · Tijmen Matthys · Sergei |
| `nail-polish` | salon / nails | Rylae Shylna |
| `salon-chair` | salon / hair | Asier |
| `barber-chair` | salon / barber | bunnypew |
| `espresso-machine`, `coffee-cups` | coffee | M.Reslan · gulvtaepper |
| `fried-chicken` | food / soul food | Andrei Alexandrescu |
| `food-cloche` | food / restaurant, catering | shtran |
| `gift-box` | retail / gift | Skipperino |
| `toolbox` | contractor / tools | LuddePudde |
| `spray-bottle` | cleaning | Pitouch-KUN |
| `kettlebell` | fitness | AJVFX |

**Picking one.** It must read **instantly** as their trade at phone size. If nothing fits,
set `"model3d": null` and log `stockpile gap: <trade>` in the Tracker. Never force a
wrong-trade model. `npm run mocks:check` suggests ids that may fit.

**Licence rules (non-negotiable).** Only free-download Sketchfab models licensed **CC0**,
**CC-BY 4.0** or **Sketchfab Free Standard**, all of which allow commercial use. Never a paid,
NonCommercial (NC), NoDerivatives (ND), ShareAlike, Editorial or view-only model. Never strip attribution: for CC-BY models the
page footer automatically shows `attributionText` as a small "3D model:" credit line.

**Downloading the files (once).** You need a free Sketchfab account → Settings → Password
& API → API token:

```bash
cd mock-factory
SKETCHFAB_API_TOKEN=<token> npm run stockpile:fetch
```

This re-checks each licence, downloads each model, compresses it for phones (meshopt
geometry + WebP textures, like the Taylor's hero car) and saves it to
`assets-3d/models/<id>.glb`. Then publish with `npm run mocks:batch`, or commit
`assets-3d/` and push.

**Adding a model:**

```bash
npm run stockpile:add -- https://sketchfab.com/3d-models/<name>-<uid> --id barber-pole --trade "salon/beauty — barber" --match "barber,barbershop"
SKETCHFAB_API_TOKEN=<token> npm run stockpile:fetch
```

`stockpile:add` reads the licence from the Sketchfab API and **refuses** anything that
isn't a free download under CC0, CC-BY or Free Standard. It writes the attribution text for you.

**The 3D viewer** is the Taylor's homepage viewer (`HeroCarModel.tsx`) reused as-is: same
camera, drag-to-rotate with touch, auto-rotate that pauses while dragging, float, and
contact shadow. The one change: lighting uses built-in light panels instead of the
original's third-party HDR download, so mocks make no outside calls. It loads only when a
mock has a model, and only once it scrolls near the screen.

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

## 11. CTA defaults by trade

`config/trade-defaults.json` maps `trade` text to the default CTA, where the CTA buttons
scroll to, the services heading and the form heading. Seeded with: auto → "Get a repair
quote", marine → "Get a quote", salon/beauty → "Book an appointment", food → "See the
menu", contractor → "Get a free estimate", cleaning, fitness, retail → "Visit us today",
default → "Contact us". To add a trade, copy an entry and change its `match` keywords.
The first match wins, so put specific trades above general ones. `npm run mocks:check`
tells you when a trade matched nothing.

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
  mocks/                 one JSON per prospect (+ _TEMPLATE.json, never built)
  generated/             hero images / logos / photos Muse saves (<slug>-hero.webp …)
  assets-3d/INDEX.json   licence-checked 3D stockpile; models/<id>.glb files
  config/site.json       baseUrl, deploy branch, Boro default colours and why-us
  config/trade-defaults.json  CTA defaults by trade (Muse edits this)
  schema/business-schema.json the JSON contract
  scripts/               check · prepare · finish · batch · remove · serve · status-board · ops · stockpile-*
  MUSE.md                Muse's remote operating manual (start here)
  src/                   the page template (Next.js 14 static export, Tailwind, react-three-fiber)
  vercel.json            build settings + noindex/CSP headers
```
