# MUSE.md — the Boro mock factory, operating manual for Muse

You (Muse, Ju's assistant agent) run this system **entirely remotely, through GitHub**.
You never need a terminal, a local copy of the code, or a Vercel login.

| Quick facts | |
|---|---|
| Repository | `savannah-io/taylorscollisions1`, branch **`main`** |
| Your folder | `mock-factory/` (you only ever touch `mocks/`, `generated/`, `config/`; see Part 4) |
| Live site | **https://boro-mocks.vercel.app** · each mock lives at `https://boro-mocks.vercel.app/<slug>/` |
| Status board (start here every session) | Pinned issue **#8 "📋 Mock factory — live status"**: https://github.com/savannah-io/taylorscollisions1/issues/8 |
| One-call operations | Workflow **"Mock factory — ops"**: https://github.com/savannah-io/taylorscollisions1/actions/workflows/mock-factory-ops.yml |
| Live link list / live detail | https://boro-mocks.vercel.app/_links.txt · https://boro-mocks.vercel.app/_report.json |
| Design | Every mock is the **Taylor's Collision homepage design**, generated from its JSON: see https://boro-mocks.vercel.app/taylors/ |
| **Starter template** (copy it for every new mock) | `mocks/starter.json`. See it live with placeholders at https://boro-mocks.vercel.app/starter/ |
| Colour previews (one per colour preset) | `https://boro-mocks.vercel.app/starter-<colour>/`, e.g. /starter-red/, /starter-purple/, /starter-green/ |
| Research prompt (run it for every lead) | `mock-factory/RESEARCH-PROMPT.md` |
| This manual | `mock-factory/MUSE.md` (always read the copy on `main`) |

## Contents

- Part 1 — Add these rules to your own standing instructions
- Part 2 — How the system works
- Part 3 — Mock a lead: the procedure
- Part 4 — Everything you can change (colours, fonts, logo, hero image/video, every text, sections) + quick switches
- Part 5 — 3D models: find, check, add, use
- Part 6 — Pre-send checklist + sending
- Part 7 — The GitHub API calls
- Part 8 — Seeing what's going on
- Part 9 — Other jobs (edit, rename, take down, restore, batch…)
- Part 10 — When something goes wrong
- Part 11 — Ju's phrases → what you do

---

## Part 1 — Add these rules to your own standing instructions

Copy this block **verbatim** into your persistent rules or memory. It's what makes you run
the factory automatically every time a new direct lead appears.

```text
BORO MOCK FACTORY: STANDING RULES (manual: mock-factory/MUSE.md in savannah-io/taylorscollisions1)

TRIGGER. Every time I find or log a NEW DIRECT LEAD (Tier 1: the business itself asked publicly
for a website, a designer or a developer), I immediately run "Mock a lead" (MUSE.md Part 3) for
it, without waiting to be asked. Also when Ju says "mock [business]" or "mock the new leads".
NOT a trigger: Tier 2+ leads (no direct ask), a business that already has a mock (check the
status board and Tracker first), a lead Ju told me to skip, or a lead that has said no.

WHERE. GitHub repo savannah-io/taylorscollisions1, branch main, folder mock-factory/.
Pushing a file to main = publishing it. Live: https://boro-mocks.vercel.app/<slug>/.
Every session starts by reading pinned issue #8 "📋 Mock factory — live status".

LOOK. Every mock is the Boro template. I control it only through the mock's JSON:
vibe (one word for the whole look: soft-luxe, editorial, bold, clean, warm, street, studio),
theme (one colour word: mauve, lavender, red, sage, gold…), logo (screenshot), hero
image/video, their photos (gallery), prices, press, the map, every text, which sections show.
The loading screen, 3D dots, floating colour and proof bar come automatically from that data.
Never HTML, never code.

START. Every new mock = a copy of mock-factory/mocks/starter.json, filled with what
RESEARCH-PROMPT.md finds. Placeholders I can't replace (Your Company, (000) 000-0000,
info@yourcompany.com, [anything in brackets]…) are hidden automatically — I never type fake info.

WHAT I MAY CHANGE. Only mock-factory/mocks/, mock-factory/generated/, mock-factory/config/,
and the "view" field of a model in mock-factory/assets-3d/INDEX.json. Stockpile additions and
downloads go ONLY through the "Mock factory — ops" workflow. I never edit code, workflows,
or anything outside mock-factory/ (that is the live Taylor's Collision site).

TRUTH. Never invent services, prices, reviews, ratings, photos, hours, phones, emails or
addresses. Everything comes from the business's own public pages or listings; unknown = null.
Business contact details only: never a personal phone, a personal email or a headshot.
The repo is PUBLIC: nothing goes in a JSON (including lead/_meta) that isn't already public.

DONE MEANS: the "Validate mock JSON" check is ✓, the "Live status" check is ✓, the mock is
listed live on the status board, and it's logged in the Master Tracker (mock-link column).

SEND POLICY: AUTO-SEND AFTER CHECKLIST. When the mock is live, I run the pre-send checklist
(MUSE.md Part 6). Only if EVERY item passes do I send the Step 2 message with the link,
myself, on the channel the lead asked on, following my playbook's wording and timing
(post+20min rule). One message per lead, never a bulk blast. Then I log it and tell Ju.
If any item fails, or the mock has "_meta.doNotSend", I do NOT send: I fix it, or tell Ju why.
Pricing ($450 build, $225 deposit) only after they reply.

TAKEDOWN. "kill the mock for X" → ops task remove-mock. No 3D model fits a trade →
model3d null + Tracker note "stockpile gap: <trade>".

WHEN RED. Read the failing check or board message, fix exactly the field it names, push
again. If it says "Setup needed", a Vercel deploy failed, or "Page removed before going
live", I tell Ju; I don't touch code.
```

---

## Part 2 — How the system works

- **One repository, one Vercel project, one domain.** You never create repositories,
  projects or servers. Every mock is a page on the same site: `boro-mocks.vercel.app/<slug>/`.
- **There's no database server: the JSON files are the database.** Each prospect is one row,
  a file at `mock-factory/mocks/<slug>.json`. GitHub stores the files and keeps the history.
- **Pushing to `main` is deploying.** When a file changes on `main`, Vercel automatically
  rebuilds the site (1–3 minutes). Every valid JSON becomes a full mock homepage in the
  **Taylor's Collision design**: hero image or video, the drag-to-rotate 3D model, services,
  demo booking calendar, reviews and so on. These are generated pages, never hand-edited HTML. A file that's removed
  is taken down on the same rebuild.
- **The checks tell you what happened.** About 30 s after a push, **"Validate mock JSON"**
  goes ✓/✗. Once the change is live, **"Live status"** goes ✓, and the status board updates.

```
you write/edit  mock-factory/mocks/<slug>.json  (+ generated/<slug>-hero.webp)
        │  PUT via GitHub API  (= a commit on main)
        ▼
GitHub ──► "Validate mock JSON" check (≈30 s: ✓, or ✗ with the field to fix)
   │
   └────► Vercel rebuilds boro-mocks (1–3 min) ──► https://boro-mocks.vercel.app/<slug>/
                                                     │
            "Live status" check ✓ + status board #8 ◄┘  (+ /_links.txt, /_report.json)
```

One broken JSON never blocks the others. It's skipped, the board says exactly why, and
every other mock stays live.

---

## Part 3 — Mock a lead: the procedure (run it for every new direct lead)

### Step 0 — Is it a trigger?
- Is it a **Tier 1 / direct ask** (the business publicly asked for a website, designer or
  developer)? If not, stop.
- Is it **already mocked**? Look for its business name on the status board (#8) and in the
  Tracker. If a mock exists, update it (Part 4.12) rather than creating a second one.

### Step 1 — Research: run `RESEARCH-PROMPT.md`
It's a ready-to-run prompt with the search plan (Google, their Google profile, website, socials,
directories, the lead post). It tells you exactly which JSON field each fact goes in, plus
images, colours and starter copy. Find as much as you can. Record each source URL in
`_meta.builtFrom`.

| Collect | Rule |
|---|---|
| Business name | Exactly as they write it (capitals, apostrophes) |
| Trade | Plain words: "Nail studio", "Soul food restaurant", "Boat dealer & marine service" |
| Town | "City, ST". Only the state known? Use the state and note it in `_meta.fieldGaps` |
| Phone / email | Public BUSINESS ones only. Personal or unverifiable → `null` |
| Address, hours | As published, else `null` |
| Services (3–6) | Their real services, menu sections or product types, each with a one-line factual blurb |
| About | 2–3 factual sentences, else `null` |
| Rating / reviews | Only real, verified Google numbers and real review text, else `null` / `[]` |
| Claims (warranties, "since 2010", "24/7"…) | Only if THEY publish it. These feed `hero.stats`, `process`, `guarantee` |
| Social links | Their real profile URLs, for `social` |

Anything you couldn't find goes in `_meta.fieldGaps`. If a missing fact means the mock
shouldn't go out yet, set `_meta.doNotSend` to the reason.

### Step 2 — Choose the slug
The business name in lowercase with hyphens, and nothing else: `Mugsy's` → `mugsys`,
`Cargo Mercantile` → `cargo-mercantile`. Check the board that it isn't taken.

### Step 3 — Build their brand kit (Part 4.4–4.7)
1. **Logo:** screenshot it from their website or Instagram profile picture, crop it to just the
   logo, and save it as `mock-factory/generated/<slug>-logo.png` (Part 4.6). No usable logo?
   Skip it; their name becomes a text logo.
2. **Vibe:** pick ONE word for the whole look (Part 4.4a): `soft-luxe` for nails, lashes,
   salons, spas, boutiques (girlier, softer); `editorial` for luxury; `bold` for auto and
   trades; `clean` for medical, legal, pro services; `warm` for food and cafés; `street` for
   barbers, tattoo, gyms; `studio` for photo, tech, creative. It sets fonts, buttons, corners,
   light or dark grounds, and a default colour.
3. **Colours:** pick ONE theme (Part 4.4) that matches their brand (their logo/sign), or
   `{ "primary": "<their main brand colour>", "dark": "<deep shade>" }`. Leave it `null` to use
   the vibe's colour.
4. **3D model:** a stockpile id that reads instantly as their trade (Part 5, 109 figures), or
   `null` plus a Tracker note `stockpile gap: <trade>`.
5. **Proof and specifics (each one makes the page stronger; never invent any):**
   - **Prices:** their published menu or price list → `"price": "From $40"` on each service.
   - **Press:** a news article, feature or "best of" list ABOUT them → `"press": [{ "name": "<publication>", "href": "<article link>", "quote": "<headline>" }]`.
   - **Rating:** their Google rating + review count → `rating`, `reviewCount`, `reviewsSource: "google"`, and up to 3 real `reviews`.
   - **Their photos:** 3–7 of their own work → `gallery.images` (two also float in the hero).
     A photo that clearly shows one exact service → that service's `"image"`.
   - **Map:** automatic from `address`. If their Google listing has their name on it, aim it:
     `"map": { "query": "<Business Name>, <full address>" }`. Check the pin lands on them.
   - **Intro:** automatic from the vibe. Change only if Ju asks (`"intro": "reveal"` = slower and
     more luxurious; `"ignite"` / `"slam"` = punchier).

### Step 4 — Hero background: image and/or video (Part 4.7)
Generate a wide desktop image, and ideally a tall phone image, with the prompt formula.
Optionally add a short muted video. Upload each to `generated/` **before** the JSON.

### Step 5 — Write the JSON and upload it
**Copy `mock-factory/mocks/starter.json`** to `mocks/<slug>.json`. It has every control,
filled with placeholders. Replace what you found (Part 4.3) and delete the `_comments` block.
- Placeholders in `slug`, `businessName`, `trade`, `town`, the headline or service names
  **stop the build**: those must be real.
- Any other placeholder you leave (phone, email, claims, badges, reviews, photos, social) is
  **hidden automatically**, and the board lists them.
- Set `"theme"` to their colour word and `"model3d"` to a model for THEIR trade. The starter's
  car only fits auto shops, and you'll get a warning otherwise. Fill `lead` with the provenance: platform, handle, verbatim ask, post URL,
post date, `tier: 1`. Then `PUT /contents/mock-factory/mocks/<slug>.json` (Part 7).

### Step 6 — Verify (about 30 s, then 1–3 min)
1. **"Validate mock JSON"** on your commit is ✓. If ✗: read its annotations, fix the named
   fields, PUT again.
2. **"Live status"** on your commit is ✓, and the board lists your slug under "✅ Live mocks".
3. `GET https://boro-mocks.vercel.app/<slug>/` returns 200.

### Step 7 — Log it, then the send decision
Copy the line from `_links.txt` into the Master Tracker (mock-link column), then run
**Part 6** (pre-send checklist → send or don't).

### Per-lead checklist (copy into your working notes)
```text
[ ] Tier 1 direct ask, not already mocked
[ ] real facts collected, sources in _meta.builtFrom, gaps in _meta.fieldGaps
[ ] slug chosen and free
[ ] logo screenshot → generated/<slug>-logo.png (or none)
[ ] vibe chosen · theme chosen (preset or primary+dark) · fonts/style only if needed
[ ] 3D model chosen (or null + "stockpile gap" note)
[ ] prices on services (their published ones) · press (real coverage) · rating/reviews (real)
[ ] gallery photos of their work · map pin lands on them (footer)
[ ] hero desktop (+ mobile) image (+ optional video) uploaded to generated/
[ ] JSON (a copy of starter.json) uploaded to mocks/<slug>.json — no "starter placeholder" errors
[ ] Validate mock JSON ✓   [ ] Live status ✓   [ ] link returns 200
[ ] logged in Master Tracker
[ ] Part 6 checklist → sent and logged  /  not sent: reason told to Ju
```

---

## Part 4 — Everything you can change, and exactly how

**Every mock is the Boro template, generated from its JSON.** The layout is Taylor's Collision's
homepage, elevated: a live 3D stage runs behind the whole page. A cloud of dots forms the
business's 3D model in the hero, then breaks apart and re-forms as you scroll (a ring, a
lattice, a wave sheet, a helix, a calendar, a star, and finally their name in dots over the
footer), over a dotted wave field that follows the cursor. Add glass cards that tilt in 3D,
an italic accent font, mono labels, smooth scrolling and a magnetic cursor. You never edit
HTML or code. You change the JSON, and the page rebuilds with your words, images, colours and
fonts. See the design two ways:
- `https://boro-mocks.vercel.app/starter/` is the **starter template**: every section, with
  placeholders showing what goes where (`mocks/starter.json`).
- `https://boro-mocks.vercel.app/taylors/` is the same design fully filled in with a real
  business (`mocks/taylors.json`).

**The one rule for every field:** `null` (or missing) = use the smart default ·
`false` = hide that thing · `[]` = none. Nothing is ever invented: sections whose data is
missing are hidden.

**Starter placeholders** count as missing on any real mock: `Your Company`, `Your City`,
`(000) 000-0000`, `info@yourcompany.com`, `123 Main Street`, `0:00`, `00+`, `0.0★`,
`Since 0000`, anything in `[square brackets]` and any `generated/starter-…` image. In
essential fields (`slug`, `businessName`, `trade`, `town`, headline, service names) they stop
the build. Anywhere else, that part is hidden and the board lists it.

### 4.1 File map

| Path (inside `mock-factory/`) | What it is | You… |
|---|---|---|
| `mocks/<slug>.json` | One prospect's whole site. **Your main tool** | Create, edit, delete (Part 7) |
| `mocks/starter.json` | **The starter template**: the full design with placeholders, live at /starter/. Copy it for every new mock | Read only, copy from it |
| `mocks/taylors.json` | Taylor's Collision fully filled in: the reference for every field | Read only |
| `generated/<slug>-logo.png` | Their logo screenshot | Upload, replace, delete |
| `generated/<slug>-hero.webp` / `-hero-mobile.webp` | Hero background images (desktop / phone) | Upload, replace, delete |
| `generated/<slug>-hero.mp4` / `-hero-mobile.mp4` | Optional hero background videos | Upload, replace, delete |
| `generated/<slug>-cert-1.png` … | Their real certification or badge images (optional) | Upload, replace, delete |
| `generated/<slug>-photo-1.webp` … | Their own photos for the gallery (optional, up to 9) | Upload, replace, delete |
| `RESEARCH-PROMPT.md` | The research prompt to run for every lead | Read only |
| `config/themes.json` | The colour presets | Add a preset (4.4) |
| `config/fonts.json` | The available fonts | Read only |
| `config/trade-defaults.json` | Defaults per trade (button text, theme, form fields, icons) | Edit (4.10) |
| `config/site.json` | Live address, Boro defaults | Edit rarely (4.11) |
| `assets-3d/INDEX.json` | The 3D stockpile list | **Only** a model's `view` (5.6). Add models via ops |
| `schema/site-schema.json` | The full JSON contract | Read only |
| `src/`, `scripts/`, `vercel.json`, `package*.json`, `.github/`, anything outside `mock-factory/` | Code + the live Taylor's site | **Never touch** |

File-naming rule for `generated/`: always start with the slug and a hyphen. That's how
takedowns and renames find the files.

### 4.2 The page, top to bottom: which fields control what

| # | Section (as on Taylor's page) | Controlled by | Hidden when |
|---|---|---|---|
| 1 | **Top strip** (desktop): phone · address · hours | `phone`, `address`, `announcement.hours` | Each piece hides if null |
| 2 | **Floating glass nav**: logo + links + button (phones: logo + call button + menu; the menu sheet shows `announcement.mobilePill`) | `logo`, `businessName`, `nav`, `navCta` | Never (logo falls back to the name) |
| 3 | **Hero**: background, eyebrow, 3-line headline (line 3 in the italic accent), sub-headline, 2 buttons, stats, and their 3D model drawn in dots | `hero.*`, `model3d`, `theme`, `fonts` | Never |
| 4 | **CTA band**: deep brand band, 2-line title, call + book buttons, a ring of dots orbiting the title | `ctaBand.*`, `phone` | `"ctaBand": false` |
| 5 | **How it works**: dark band with steps, "by the numbers", promises | `process.*` | `process` is null (the default) |
| 6 | **Booking**: heading + the DEMO date → time → details calendar | `booking.*` | Taken out of `sections` |
| 7 | **Guarantee**: badges + certification logos | `guarantee.*` (or real `whyUs` points) | `guarantee` is null |
| 8 | **Services**: heading + bento grid (the first service is the big card) | `servicesSection.*`, `services[]` | Never (needs 3+ services) |
| 9 | **Gallery**: their own photos in a grid (the first is big) | `gallery.*` | No photos |
| 10 | **Reviews**: badge, title, review cards | `reviewsSection.*`, `reviews[]`, `reviewsSource` | `reviews` is `[]` |
| 11 | **Footer**: closing title + buttons, their name spelled in dots, logo/about/social + Explore + Visit + Hours + mock line | `footer.*`, `about`, `social`, `address`, `hours`, `email` | Never (the mock line is mandatory) |
| — | Section order + on/off | `sections` | — |
| — | 3D dots, wave field, smooth scroll, film grain, cursor ring, custom cursor | `effects.*` | `false` each |

### 4.3 Field reference

**Core (required)**

| Field | Example | Notes |
|---|---|---|
| `slug` | `"eclipse-studio"` | Lowercase-hyphen, **= file name**, becomes the link |
| `businessName` | `"Eclipse Studio"` | Exactly as they write it |
| `trade` | `"Nail studio"` | Picks the trade defaults (4.10) |
| `town` | `"Statesboro, GA"` | |
| `headline` *or* `hero.headline` | `"Nails that pop"` / `["Nails", "That", "Pop"]` | See hero below |
| `services` | `[{ "name": "Acrylic Sets", "blurb": "Full sets from $45.", "icon": "sparkles" }]` | 3–6 real services. `icon` optional (4.8) |

**Contact + brand**

| Field | Example | Notes |
|---|---|---|
| `phone` | `"(912) 681-7777"` | Click-to-call everywhere. `null` = no call buttons |
| `email` | `"hello@shop.com"` | Public business email only |
| `address` | `"104 Rushing Ln, Statesboro, GA 30458"` | The first comma splits it onto 2 footer lines |
| `hours` | `"Mon–Fri 9–6"` **or** `[{ "days": "Mon – Fri", "time": "8:30a – 6:00p" }, { "days": "Sat – Sun", "time": "Closed", "closed": true }]` | The table form makes Taylor's footer hours card |
| `about` | `"Family-owned since…"` | Footer brand column |
| `vibe` | `"soft-luxe"` (or a word like `"girly"`, `"luxury"`, `"rugged"`) | 4.4a |
| `theme` | `"mauve"` or `{ "primary": "#E04529", "dark": "#0E2D46" }` | 4.4 |
| `style` | `{ "grounds": "dark", "buttons": "square" }` (rarely: overrides one piece of the vibe) | 4.4a |
| `fonts` | `{ "display": "Anton", "body": "Archivo" }` (rarely: overrides the vibe's fonts) | 4.5 |
| `intro` | `"bloom"` · `false` (null = the vibe's loading screen) | 4.4b |
| `ribbon` | `null` = a slow marquee of their service names (with their photos) under the hero · `["Walk-ins welcome", "Gel-X", "Custom art"]` = your own short words · `false` = hide | — |
| `services[].price` | `"From $40"` — exactly as THEY publish it; shown big on the card. null = no price | — |
| `services[].image` | `"generated/<slug>-photo-2.png"` — THEIR photo of exactly that service; the card becomes a photo card. Only when you're sure the photo shows that service | — |
| `map` | `null` = a real Google Map of their `address` in the footer (automatic) · `{ "query": "Eclipse Studio, 840 Buckhead Dr, Statesboro, GA" }` = aim it at their Google listing · `false` = no map | — |
| `press` | `[{ "name": "Grice Connect", "href": "https://…article…", "quote": "headline" }]` — REAL coverage about them (news article, magazine, "best of" list) with its link. Shown as "As featured in" under the hero buttons and in the proof bar | — |
| `logo` | `"generated/eclipse-studio-logo.png"` | 4.6 |
| `social` | `{ "instagram": "https://instagram.com/…", "facebook": "https://…" }` | Real profiles only: instagram, facebook, tiktok, youtube, x, linkedin, google, yelp |
| `ctaText` | `"Book Now"` | Main button text everywhere. `null` = trade default |

**Top bar + menu**

| Field | Example | Notes |
|---|---|---|
| `announcement.hours` | `"Mon–Fri · 8:30 AM – 6:00 PM"` | The pill on the desktop top bar |
| `announcement.mobilePill` | `"Free Estimates"` | Only if true for them |
| `nav` | `[{ "label": "Services", "target": "services" }]` | Targets: `top`, `schedule`, `services`, `reviews`, `contact`, `call`, or an https link |
| `navCta` | `{ "label": "Schedule Now", "target": "schedule" }` | `false` = no button |

**Hero** (`hero.*`)

| Field | Example | Notes |
|---|---|---|
| `background` | `{ "desktop": "generated/x-hero.webp", "mobile": "generated/x-hero-mobile.webp", "video": "generated/x-hero.mp4", "videoMobile": "generated/x-hero-mobile.mp4" }` | 4.7. All null = dark theme-coloured hero |
| `eyebrow` | `"Duluth, Georgia · Since 2010"` | Small line above the headline. `null` = "town · trade" |
| `headline` | `["Expert", "Auto Body", "Repair"]` | **3 lines** = big white / small spaced "kicker" / big accent colour. **2 lines** = white / accent. **1 line** = accent. Short words look best (≤ 12 letters a line) |
| `tagline` | `"Lifetime warranty · Insurance approved · Free estimates"` | Desktop line under the headline (spaced capitals) |
| `subheadline` | `"Insurance-approved **collision repair** in Duluth"` | Phone sentence (desktop too if no tagline). `**stars**` = highlighted words |
| `primaryCta` / `secondaryCta` | `{ "label": "Schedule Estimate", "target": "schedule" }` | `false` = hidden |
| `stats` | `[{ "value": "5.0★", "label": "Google" }, { "value": "155+", "label": "Reviews" }]` | Up to 4. **Real only.** `[]` = made from a real rating, or hidden |
| `scrollCue` | `"See Our Work"` | Phone scroll hint. `false` = hidden |

**CTA band** (`ctaBand.*`): `kicker` (small line, e.g. "Free. Fast. No Obligation."),
`title` (`["Ready To Get", "Your Car Fixed?"]`, the second line is lighter), `callLabel`
(`"Call (770) 495-0050"`), `bookLabel` (`"Book Online ↓"`). `"ctaBand": false` hides it.

**How it works** (`process.*`, **claims, real only**): `eyebrow`, `title` (2 lines),
`text`, `steps` (`[{ "title", "body", "icon" }]`, numbered automatically), `numbersTitle`,
`numbers` (`[{ "value": "15+", "label": "Years", "sub": "Serving Duluth since 2010" }]`, up
to 4), `promisesTitle`, `promises` (list of short lines).

**Booking** (`booking.*`, the demo form): `eyebrow`, `title` (2 lines; the 2nd is
highlighted), `text`, `cardTitle`, `cardSubtitle`, `closedDays` (`[0, 6]` = Sun + Sat greyed
out), `closedNote` (`"Closed weekends"`), `slots`
(`[{ "period": "Morning", "times": ["9:00 AM", "10:00 AM"] }]`), `extraField`
(`{ "label": "Vehicle", "placeholder": "2020 Honda Accord" }`, `false` = none), `notesField`,
`submitLabel`, `footnote`.

**Guarantee** (`guarantee.*`, **claims, real only**): `eyebrow`, `badges`
(`[{ "value": "LIFETIME", "label": "WARRANTY" }]`, up to 4), `certifications`
(`[{ "image": "generated/<slug>-cert-1.png", "alt": "BBB Accredited", "href": "https://…" }]`,
only their real certifications).

**Services heading** (`servicesSection.*`): `eyebrow`, `title` (`"What We Fix."`), `text`,
`featuredLabel` (link on the big card; `false` = none), `button`
(`{ "label": "Explore Our Services", "href": "https://their-site.com/services" }`).

**Gallery** (`gallery.*`, **their own photos only**): `eyebrow`, `title` (`"Our Work."`), `text`,
`images` (`["generated/<slug>-photo-1.webp", …]`, or objects `{ "src", "alt" }`, up to 9).
Never people's faces in focus, never another business's or stock photos.

**Reviews** (`reviewsSection.*` + `reviews` + `reviewsSource`): `reviews` =
`[{ "text": "…", "author": "Jordan P.", "rating": 5 }]` (**real only**).
`"reviewsSource": "google"` shows the Google badge and "Verified Customer". The section has
`badge`, `title` (2 lines), `text`, and `button` (`{ "label": "View All Reviews", "href": "https://…" }`).

**Footer** (`footer.*`): `kicker`, `title` (the big closing line), `button`, `about`,
`extraLink` (`{ "label": "Join Our Team", "href": "https://…" }`). The mock line is always added.

**Layout + effects**: `sections` = order and visibility, e.g.
`["hero", "ctaBand", "services", "gallery", "booking", "reviews"]` (the hero is always first).
`effects` = `{ "particles": true, "waves": true, "smoothScroll": true, "grain": true, "cursorHalo": true, "cursor": { "light": "generated/<slug>-cursor.png", "dark": "…" } }`.
`actionBar` = on phones, a Book + Call bar pinned to the bottom after the hero (default on).
`aurora` = the soft floating colour drifting behind every section in three hues of their theme
(default on).
`particles` = the cloud of dots (3D model + section forms + name in dots), `waves` = the dotted
wave field, `cursorHalo` = the dot-and-ring cursor with magnetic buttons, `cursor` = optional
custom cursor PNGs instead of the ring. All default to on; leave `effects` out. (Old names still
work: `ambientField` = `waves`; `cursorSparks` is retired and ignored.)

**3D**: `model3d` (a stockpile id, Part 5), `model3dTrade` (your note).

**Proof (automatic, real data only):** their Google `rating` + `reviewCount`, `press`, and
`guarantee.certifications` appear in a proof bar under the hero, and the strongest one sits under
the hero buttons. Their own `gallery` photos also float beside the 3D figure on desktop. The more
real proof you find, the stronger the page — never invent any.

**Not shown on the page**: `lead`, `_meta` (`builtFrom`, `fieldGaps`, `doNotSend`), `_comments`.

### 4.4a The vibe: ONE word sets the look (`vibe`)
`"vibe": "soft-luxe"` restyles the whole page to suit the kind of business: the fonts (headings,
text, the italic accent, labels), button shape and lettering, corner roundness, light or dark
grounds, the paper tone, and a default colour family. Pick it from **what the business is and
how it presents itself**: a nail studio with a pastel Instagram → `soft-luxe`; a body shop →
`bold`; a cocktail bar → `editorial`. `theme` still sets the colour and wins over the vibe's
default colour. **See each one live** (links below).

| Vibe (write this) | Look | Best for | What it sets | Words that pick it | Live preview |
|---|---|---|---|---|---|
| `soft-luxe` | {'font': 'body', 'size': 10.5, 'track': '0.26em', 'weight': 500, 'case': 'upper'} | nail studios, lashes & brows, hair & beauty salons, spas, med-spas, bridal, boutiques, florists, candles | Cormorant Garamond + Jost + Cormorant Garamond italic · light grounds · pill buttons · `mauve` | girly, girlie, feminine, beauty, soft, pretty, dainty, glam, chic | https://boro-mocks.vercel.app/starter-soft-luxe/ |
| `editorial` | {'font': 'body', 'size': 10.5, 'track': '0.24em', 'weight': 600, 'case': 'upper'} | fine dining, cocktail & wine bars, jewellers, watches, tailors, luxury real estate, interior design, custom homes, private chefs | Bodoni Moda + Manrope + Bodoni Moda italic · dark grounds · square buttons · `gold` | luxury, luxe, upscale, premium, high-end, elegant, sophisticated, exclusive | https://boro-mocks.vercel.app/starter-editorial/ |
| `bold` | {'font': 'display', 'size': 13, 'track': '0.14em', 'weight': 600, 'case': 'upper'} | auto body, mechanics, tires, towing, roofing, contractors, construction, HVAC, plumbing, electrical, pressure washing, moving, marine services | Barlow Condensed + Barlow · dark grounds · soft buttons · `blue` | rugged, industrial, trades, tough, strong, masculine, bold, blue-collar | https://boro-mocks.vercel.app/starter-bold/ |
| `clean` | {'font': 'body', 'size': 11, 'track': '0.16em', 'weight': 600, 'case': 'upper'} | dental, medical, chiropractic, therapy, law, accounting, insurance, financial advisers, IT services, cleaning, home services, tutoring | Plus Jakarta Sans + Plus Jakarta Sans + Newsreader italic · light grounds · soft buttons · `teal` | professional, pro, corporate, medical, trustworthy, minimal, simple, fresh | https://boro-mocks.vercel.app/starter-clean/ |
| `warm` | {'font': 'body', 'size': 11, 'track': '0.18em', 'weight': 600, 'case': 'upper'} | cafés, coffee shops, bakeries, restaurants, soul food, food trucks, ice cream, pet groomers, daycares, plant shops, farm stands | Fraunces + Figtree + Fraunces italic · light grounds · pill buttons · `terracotta` | cozy, friendly, homey, rustic, inviting, welcoming, local, family | https://boro-mocks.vercel.app/starter-warm/ |
| `street` | {'font': 'body', 'size': 11, 'track': '0.18em', 'weight': 700, 'case': 'upper'} | barbers, tattoo & piercing, streetwear, gyms, boxing & MMA, sneaker shops, nightlife, car audio & tint, skate shops | Anton + Archivo · dark grounds · square buttons · `red` | urban, edgy, gritty, loud, hype, raw | https://boro-mocks.vercel.app/starter-street/ |
| `studio` | {'font': 'mono', 'size': 11, 'track': '0.16em', 'weight': 500, 'case': 'upper'} | photographers, videographers, design & marketing agencies, IT & tech, music & podcast studios, drones, gaming, co-working | Bricolage Grotesque + Instrument Sans + Instrument Serif italic · dark grounds · pill buttons · `sky` | techy, tech, creative, futuristic, digital, modern | https://boro-mocks.vercel.app/starter-studio/ |

**Leave `vibe` out** and the trade's default vibe is used (`config/trade-defaults.json`: salons →
soft-luxe, food → warm, auto/trades/marine → bold, fitness → street, retail → editorial,
cleaning and anything else → clean).

**Fine-tune one piece** (rarely needed) with `style`, without leaving the vibe:
`"style": { "grounds": "light" | "dark", "buttons": "pill" | "soft" | "square", "corners": "round" | "soft" | "sharp", "align": "left" | "center", "eyebrow": "rule" | "dot" | "plain", "paper": "warm" | "cool" | "neutral" }`.
`grounds: light` = cream/white hero and sections with one deep band and a dark footer;
`dark` = deep hero and bands. Fonts can be overridden with `fonts` (4.5).

**Girlier / softer** = `"vibe": "soft-luxe"` + a soft colour (`mauve`, `blush`, `lavender`,
`plum`, `sage`). **More masculine / tougher** = `bold` or `street` + `blue`, `navy`,
`charcoal`, `red`. **More upscale** = `editorial` + `gold`, `charcoal`, `burgundy`.

### 4.4b The loading screen (`intro`)
Every mock opens on a deep, theme-coloured screen where their logo fills in two tones. Then the
logo **turns into dots**: they burst out with a flash, the curtain opens, and the dots gather into
the hero's 3D figure while the camera glides in. The vibe picks the feel. Change it with
`"intro": "<preset>"`, or turn it off with `"intro": false`. Repeat visits in the same session get a
quick version.

| Intro (write this) | Feel | Best for |
|---|---|---|
| `bloom` | Bloom — soft, slow, glowing | beauty, nails, lashes, spas, florists, bridal |
| `reveal` | Reveal — a slow sweep of light, cinematic | luxury, fine dining, cocktail bars, jewellers, real estate |
| `ignite` | Ignite — strong and punchy | auto, trades, contractors, marine |
| `calm` | Calm — crisp and composed | medical, dental, legal, financial, professional services |
| `glow` | Glow — warm, rising like steam | cafés, bakeries, restaurants, food |
| `slam` | Slam — fast and loud | barbers, gyms, tattoo, streetwear |
| `scan` | Scan — techy, precise | studios, tech, photographers, agencies |

Default per vibe: soft-luxe → bloom, editorial → reveal, bold → ignite, clean → calm, warm → glow,
street → slam, studio → scan. It uses their logo when it has a clean background. Otherwise it
spells their name. Timings live in `config/intros.json`.

### 4.4 Colours: ONE word (`theme`)
`"theme": "red"` recolours **everything**: buttons, bands, gradients, glows, stripes, the
calendar, the 3D lighting and the cursor effects. Every preset is tuned to look premium:
deeper, richer tones (royal not neon, forest not lime, gold not yellow) on a deep
background; the softer families (mauve, blush, lavender, plum, sage, terracotta, sand) are dusty
and deep, never neon. **See each one live** on the starter (the links below).

| Preset (write this) | Look | Best for | Live preview |
|---|---|---|---|
| `sky` | Light blue + deep navy — Taylor's Collision exact | the starter template; auto body, mechanics, detailing, anything clean + techy | https://boro-mocks.vercel.app/starter-sky/ |
| `blue` | Royal blue + midnight | auto, towing, plumbing, HVAC, insurance, tech | https://boro-mocks.vercel.app/starter-blue/ |
| `navy` | Navy + deep navy | marine, legal, finance, real estate, security | https://boro-mocks.vercel.app/starter-navy/ |
| `teal` | Deep teal + dark ocean | pools, cleaning, dental, medical, wellness, marine | https://boro-mocks.vercel.app/starter-teal/ |
| `green` | Forest green + evergreen | landscaping, lawn care, outdoors, garden centres, organic | https://boro-mocks.vercel.app/starter-green/ |
| `gold` | Gold + near-black | construction, roofing, premium services, jewellers, barbers | https://boro-mocks.vercel.app/starter-gold/ |
| `boro` | Gold + navy (Boro house colours) | default / premium / anything | https://boro-mocks.vercel.app/starter-boro/ |
| `orange` | Burnt orange + charcoal | retail, hardware, BBQ, moving, auto parts | https://boro-mocks.vercel.app/starter-orange/ |
| `red` | Deep red + black | restaurants, fitness, towing, fire/safety, pizza | https://boro-mocks.vercel.app/starter-red/ |
| `burgundy` | Burgundy + wine-black | lounges, wine bars, steakhouses, salons, boutiques | https://boro-mocks.vercel.app/starter-burgundy/ |
| `pink` | Rose + plum-black | salons, lashes, nails, bakeries, boutiques | https://boro-mocks.vercel.app/starter-pink/ |
| `purple` | Royal purple + midnight | nail studios, spas, beauty, lounges, creative studios | https://boro-mocks.vercel.app/starter-purple/ |
| `brown` | Coffee brown + espresso | coffee shops, bakeries, soul food, leather, woodwork | https://boro-mocks.vercel.app/starter-brown/ |
| `charcoal` | Steel grey + black (monochrome) | black/white/grey brands, luxury, detailing, minimalist | https://boro-mocks.vercel.app/starter-charcoal/ |
| `mauve` | Dusty mauve + aubergine | nail studios, lashes, salons, bridal, boutiques (soft-luxe) | https://boro-mocks.vercel.app/starter-mauve/ |
| `blush` | Blush rose + deep wine | beauty, bakeries, florists, baby & kids boutiques | https://boro-mocks.vercel.app/starter-blush/ |
| `plum` | Plum + black-cherry | spas, lounges, wine bars, beauty | https://boro-mocks.vercel.app/starter-plum/ |
| `lavender` | Soft lavender + night violet | nail & lash studios, wellness, candles, florists | https://boro-mocks.vercel.app/starter-lavender/ |
| `sage` | Sage green + deep moss | wellness, yoga, florists, plant shops, organic, skincare | https://boro-mocks.vercel.app/starter-sage/ |
| `terracotta` | Terracotta + espresso | cafés, bakeries, restaurants, pottery, home goods (warm) | https://boro-mocks.vercel.app/starter-terracotta/ |
| `sand` | Sand taupe + dark umber | interiors, linen, minimalist boutiques, salons | https://boro-mocks.vercel.app/starter-sand/ |

**Everyday words work too:**
- `sky` ← baby-blue, cyan, light-blue, sky-navy, taylors
- `blue` ← blue-black, cobalt, royal-blue
- `navy` ← dark-blue, indigo, royal-navy
- `teal` ← aqua, aqua-deep, mint, teal-navy, turquoise
- `green` ← emerald, emerald-forest, forest, lime, lime-black
- `gold` ← amber, amber-charcoal, mustard, yellow
- `boro` ← gold-navy
- `orange` ← copper, orange-slate
- `red` ← crimson, crimson-charcoal, red-black, scarlet
- `burgundy` ← maroon, oxblood
- `pink` ← fuchsia, magenta, pink-plum
- `purple` ← lavender-midnight, purple-black, violet
- `brown` ← coffee, copper-espresso, espresso
- `charcoal` ← black, gray, grey, monochrome, silver, slate-black, white
- `mauve` ← dusty-rose
- `blush` ← nude, pastel-pink, rose
- `plum` ← wine
- `lavender` ← lilac, pastel-purple
- `sage` ← eucalyptus, olive
- `terracotta` ← clay, rust
- `sand` ← beige, cream, tan, taupe

**How to choose:** look at their logo, sign or website, and write the colour family. A black,
white or grey brand → `charcoal`. Can't tell → `null` (the trade default).

**Exact brand colour instead:** `"theme": { "primary": "#E04529", "dark": "#0E2D46" }`.
- `primary` = their main brand colour. Use a medium-to-deep shade; very pale colours get a
  warning.
- `dark` = a navy, black, charcoal or very deep shade. If it's too light, it's deepened
  automatically.
- `{ "preset": "red", "dark": "#000000" }` keeps a preset but swaps its dark.

**Add a preset:** `config/themes.json` → copy an entry under `presets`, rename it, change
`primary` + `dark`. It gets a live preview at `/starter-<name>/` automatically.

### 4.5 Fonts (`fonts`)
**Fonts come from the vibe (4.4a)** — normally you don't set them. To override one piece:
`"fonts": { "display": "<name>", "body": "<name>", "accent": "<name>" | false }`. Only these names work (self-hosted, no Google calls). Condensed
fonts (Bebas Neue, Anton, Oswald, Barlow Condensed, Archivo Black) show in capitals; the rest
show as you type them.

**The accent:** the highlighted line of every heading (hero line 3, the second line of
two-line titles) is set in an italic serif. Wrap any word in asterisks to put it in the accent
too: `"title": "Recent *sets.*"`. `"accent": false` turns it off (the line is then just
coloured).

| Display (big headings) | Style |
|---|---|
| `Cormorant Garamond` | refined high-contrast serif — beauty, bridal, luxury |
| `Bodoni Moda` | fashion didone — upscale, editorial |
| `Fraunces` | soft warm serif — cafés, bakeries, food |
| `Plus Jakarta Sans` | clean geometric sans — professional services |
| `Bricolage Grotesque` | modern grotesk — the default; elegant and techy, fits any trade |
| `Bebas Neue` | tall condensed — Taylor's (capitals) |
| `Anton` | heavy condensed — bold, loud (capitals) |
| `Oswald` | condensed — clean, sporty (capitals) |
| `Barlow Condensed` | condensed — industrial, trades (capitals) |
| `Archivo Black` | wide heavy — retail, streetwear (capitals) |
| `Montserrat` | geometric bold — modern, friendly |
| `Poppins` | rounded geometric — salons, cafés |
| `Righteous` | retro rounded — diners, lounges, fun |
| `Playfair Display` | elegant serif — restaurants, boutiques, beauty |
| `DM Serif Display` | classic serif — spas, florists, upscale |

| Body (text, buttons) | Style |
|---|---|
| `Jost` | geometric (Futura-like) — beauty, fashion |
| `Manrope` | refined modern — upscale |
| `Plus Jakarta Sans` | clean, friendly-professional |
| `Figtree` | warm, friendly |
| `Archivo` | sturdy grotesk — street, gyms |
| `Barlow` | industrial — trades, auto |
| `Instrument Sans` | clean modern — the default |
| `Inter` | neutral — Taylor's |
| `DM Sans` | soft modern |
| `Montserrat` | geometric |
| `Poppins` | rounded, friendly |
| `Lato` | warm classic |
| `Nunito` | round, soft |
| `Open Sans` | plain, very readable |
| `Roboto` | neutral, techy |

| Accent (the italic line) | Style |
|---|---|
| `Cormorant Garamond` | refined italic — beauty, luxury |
| `Bodoni Moda` | fashion italic — editorial |
| `Fraunces` | soft italic — warm, food |
| `Newsreader` | calm italic — professional |
| `Instrument Serif` | editorial italic serif — the default |
| `Playfair Display` | high-contrast italic — upscale, beauty |
| `DM Serif Display` | soft classic italic |

Headlines resize themselves to fit phones for every font. Labels, menus and buttons follow the
vibe (its body or display font; the studio vibe uses Geist Mono).

### 4.6 Logo (screenshot it)
1. Find their logo: website header, Instagram or Facebook profile picture, Google Business
   Profile, a sign in their own photos.
2. Screenshot it as large and sharp as possible. Crop tight to just the logo, with no other
   text or UI. Any plain or softly textured background is fine: **it is removed automatically**
   so the logo blends into the page.
3. Save as PNG and upload to `mock-factory/generated/<slug>-logo.png` (base64 PUT, Part 7).
4. Set `"logo": "generated/<slug>-logo.png"`. The build cuts out the background, trims it, and
   on each surface shows either their own colours (when they contrast) or a one-colour version
   (deep ink on light glass, white on dark). A logo on a busy photo can't be cut out cleanly:
   it's shown as a neat framed badge and the board warns you, so find a cleaner screenshot.
   To force a look: `"logo": { "src": "generated/<slug>-logo.png", "style": "original" }`
   (`auto` default · `original` their colours always · `mono` one colour always · `badge` framed).
- Never use a person's photo as a logo. No logo → `"logo": null`, and their name shows as a
  styled text logo.
- **Name beside the logo (Ju's nav rule, Nov 30, 2026):** if the logo is a badge/seal/icon
  whose artwork doesn't carry the business name, set
  `"logo": { "src": "generated/<slug>-logo.png", "withName": true }` — the nav and footer
  then show the business name as text beside the mark, set in the mock's display font.
  Leave `withName` unset when the name is already inside the logo artwork (wide wordmarks).

### 4.7 Hero background: image and/or video, desktop and mobile
| Slot | Spec | If missing |
|---|---|---|
| `hero.background.desktop` | Wide image, about **1920×1080** (16:9), `.webp`/`.jpg`/`.png` | Dark theme-coloured hero with ambient particles |
| `hero.background.mobile` | Tall image, about **1080×1920** (9:16) | The desktop image, cropped to fit |
| `hero.background.video` | `.mp4` (H.264) or `.webm`, **≤15 MB**, about 10 s loop, **no sound**, 1280×720+ | Desktop shows the image |
| `hero.background.videoMobile` | Same, portrait 720×1280 | Phones show the mobile image |

- Phones only download the phone video, and desktops only the desktop video. The image shows
  until the video plays, and users who prefer reduced motion always see the image.
- Generate images with this formula (keep it word for word):
  > "Wide hero background for a [trade] business website, [their main service in action, e.g. 'a nail tech finishing a gel manicure, close-up hands'], dramatic lighting like a high-end auto shop site, dark rich tones with [prospect's primary color] accents, clean uncluttered space on the left third for headline text, photorealistic, no text, no logos, no signage, no people's faces in focus."
- For the mobile image use the same prompt, but "Tall vertical hero background…" with
  "clean space in the top half for headline text".
- Their OWN real photo of their premises or work may be used instead, but never a stock photo
  presented as theirs, never text in the image, and never faces in focus.
- A dimmed ground-gradient overlay is always applied (Hero image rule, Ju Nov 30 2026): near-full
  ground at the left/text edge, opening up fast toward the image side so the photo stays clearly
  visible where its subject sits. Never a flat wash over the whole image — the headline stays
  readable AND the background image can still be seen.

### 4.8 Icons (for `services[].icon` and `process.steps[].icon`)
`wrench-screwdriver` `wrench` `paint-brush` `scale` `clipboard-check` `sparkles` `truck` `bolt`
`cog` `currency` `check-badge` `swatch` `heart` `star` `scissors` `face-smile` `fire` `cake`
`shopping-bag` `user-group` `home` `shield-check` `building` `calendar` `trophy` `gift` `tag`
`map-pin` `phone` `key` `clock` `camera` `chat` `sun` `beaker` `musical-note` `globe` `rocket`
`hand-thumb-up`. Missing icons get the trade's defaults.

### 4.9 Sections: order and on/off
`"sections": ["hero", "ctaBand", "process", "booking", "guarantee", "services", "reviews"]` is
Taylor's order (the default). Reorder or remove names to change the page. Sections without
data are skipped automatically, so you don't need to remove them yourself.

### 4.10 `config/trade-defaults.json` (defaults per trade)
Used only when a mock leaves a field `null`. An entry matches the mock's `trade` text if any
`match` keyword appears. **The first match wins**, so keep specific trades above `retail`.
Each entry sets `ctaText`, `ctaTarget`, `servicesTitle`, `formTitle`, `themePreset`,
`ctaBandTitle`, `bookingTitle`, `extraField`, `notesField` and `serviceIcons`. To add a trade,
GET the file, copy an entry (e.g. auto), change `category`, `match` and the texts, and PUT it
with its `sha`.

### 4.11 `config/site.json` (rarely)
`baseUrl` (the live address: leave it), `defaultWhyUs`, `deployBranch` (`main`).

### 4.12 Switch things on command (each is one JSON edit, then PUT)
| Ju says / you want | Change |
|---|---|
| "make it blue and black" | `"theme": "blue-black"` |
| "use their brand colours" | `"theme": { "primary": "<logo colour>", "dark": "<dark>" }` |
| "make it girlier / softer" | `"vibe": "soft-luxe"` + `"theme": "mauve"` (or blush, lavender, plum) |
| "make it more upscale / luxury" | `"vibe": "editorial"` + `"theme": "gold"` (or charcoal, burgundy) |
| "make it bolder / tougher" | `"vibe": "bold"` (trades) or `"street"` (barbers, gyms) |
| "make it cleaner / more professional" | `"vibe": "clean"` |
| "make it warmer / friendlier" | `"vibe": "warm"` |
| "make it light instead of dark" (or the reverse) | `"style": { "grounds": "light" }` / `"dark"` |
| "square buttons" / "round buttons" | `"style": { "buttons": "square" }` / `"pill"` |
| "make the loading screen slower / more luxury" | `"intro": "reveal"` (or bloom) · punchier: `"ignite"` / `"slam"` · none: `false` |
| "show their prices" | add `"price": "From $40"` to each service (their published prices only) |
| "different heading font" | `"fonts": { "display": "Bodoni Moda" }` (4.5 list) |
| "show the logo in their colours" | `"logo": { "src": "generated/<slug>-logo.png", "style": "original" }` |
| "use their logo" | Upload `generated/<slug>-logo.png` → `"logo": "generated/<slug>-logo.png"` |
| "change the name" | `"businessName": "…"` (the slug and link stay the same) |
| "put a video in the hero" | Upload the mp4(s) → `hero.background.video` / `videoMobile` |
| "new hero picture" | Upload → `hero.background.desktop` (+ `mobile`) |
| "change the headline" | `hero.headline`: `["Line 1", "Line 2", "Line 3"]` |
| "change the buttons" | `hero.primaryCta` / `secondaryCta` / `navCta` / `ctaText` |
| "hide the CTA band" | `"ctaBand": false` |
| "add how-it-works" | Fill `process` (real steps only) |
| "move services above booking" | `"sections": ["hero", "ctaBand", "services", "booking", "reviews"]` |
| "calm the 3D down" / "no moving dots" | `"effects": { "particles": false }` (dots) · `"waves": false` (wave field) |
| "turn off smooth scrolling" | `"effects": { "smoothScroll": false }` |
| "different 3D model" | `"model3d": "<id>"` (Part 5) |
| "change the booking form" | `booking.cardTitle`, `extraField`, `slots`, `closedDays`… |
| "add their reviews" | `reviews` (real), `reviewsSource: "google"` if from Google |

Every edit: GET the file → change → PUT with `sha` → ✓ checks → live in 1–3 min.

---

## Part 5 — 3D models: find, check, add, use

The hero draws the business's object as a cloud of dots that turns slowly and follows the cursor.
Each object is a **dot figure**: a small pre-baked file in the **stockpile** (`assets-3d/INDEX.json`
lists them; the files are `assets-3d/points/<id>.bin`). You **use** one by putting its `id` in a
mock's `model3d`. You **add** one with one ops call: it licence-checks the model, downloads it,
bakes the dots and commits for you. You never handle 3D files yourself.

### 5.1 What's in the stockpile now (109 figures)

| id | Trade | Title on Sketchfab | Licence |
|---|---|---|---|
| `auto-sedan` | auto/auto repair, body shop, detailing | Generic Sport Coupé Car | CC-BY |
| `car-concept-ev` | auto/detailing, EV, dealership | Luxury concept car | CC-BY |
| `wheel-rim-tire` | auto/tires & wheels | Concept car Rim | CC-BY |
| `motorcycle` | auto/motorcycle shop | SPY-HYPERSPORT | CC-BY |
| `tow-truck` | auto/towing, roadside | Tow Truck | CC-BY |
| `camper-van` | auto/RV, camper rental | Motorhome RV | CC-BY |
| `marine-bass-boat` | marine/fishing boats, boat dealer | Bass Boat | CC-BY |
| `marine-yacht` | marine/yachts, charters | Yacht IV | CC-BY |
| `sailboat` | marine/sailing, charters | Sailboat | CC-BY |
| `outboard-motor` | marine/boat repair, outboard service | Boat Motor | CC-BY |
| `jet-ski` | marine/watersports rental | Jet-ski | CC-BY |
| `airliner` | aviation/airline, travel | Commercial Aircraft | CC-BY |
| `private-jet` | aviation/private jet, charter | Jet Plane | CC-BY |
| `prop-plane` | aviation/flight school, small aircraft | Plane | CC-BY |
| `helicopter` | aviation/helicopter tours, charter | SNCASE SE.3130 Alouette II | CC-BY |
| `nail-polish` | salon/beauty — nails | Bottle of red nail polish | CC-BY |
| `salon-chair` | salon/beauty — hair | hairdressing chair | CC-BY |
| `barber-chair` | salon/barber | Barber Chair | CC-BY |
| `hair-dryer` | salon/hair, blowout bar | Hair Dryer | CC-BY |
| `hair-scissors` | salon/hair, haircuts | Scissors | CC-BY |
| `lipstick` | beauty/makeup, cosmetics | Lipstick | CC-BY |
| `perfume-bottle` | beauty/fragrance boutique | Perfume Bottle | CC-BY |
| `tattoo-machine` | beauty/tattoo, piercing | Tattoo machine (Homework "details") | CC-BY |
| `espresso-machine` | food/coffee, cafe | espresso machine(product) | CC-BY |
| `latte-cup` | food/coffee, tea | Coffee Cup | CC-BY |
| `fried-chicken` | food/restaurant — soul food, chicken | Krispy Fried Chicken | CC-BY |
| `food-cloche` | food/restaurant — general, catering | Food Cover Cloche Plate Platter | CC-BY |
| `burger` | food/burgers, diner | Hamburger | CC-BY |
| `pizza-slice` | food/pizzeria | Pizza Slice | CC-BY |
| `taco` | food/mexican, tacos | Taco | CC-BY |
| `lobster` | food/seafood restaurant | Lobster | CC-BY |
| `bbq-grill` | food/BBQ, grill | Barbecue Grill | CC-BY |
| `cupcake` | food/bakery, desserts | Extra Chocolate Marshmallow Cupcake | CC-BY |
| `birthday-cake` | food/bakery, cakes | Birthday Cake | CC-BY |
| `donut` | food/donuts, bakery | Donut 2.0 | CC-BY |
| `ice-cream-cone` | food/ice cream, gelato | Bola de Sorvete | CC-BY |
| `chef-hat` | food/catering, private chef | Chef Hat | CC-BY |
| `chef-knife` | food/restaurant, catering, culinary | Clean Chef / Kitchen Knife | CC-BY |
| `cocktail-martini` | food/bar, lounge | cocktail (Martini) | CC-BY |
| `wine-bottle-glass` | food/wine bar, winery | Wine Bottle and Glass | CC-BY |
| `beer-glass` | food/brewery, taproom | Beer | CC-BY |
| `beer-tap` | food/brewery, bar | Game Ready - Beer Tap | CC-BY |
| `wedding-cake` | events/weddings, cake design | Wedding Cake | CC-BY |
| `trophy` | events/awards, engraving, sports leagues | Golden Trophy | CC-BY |
| `gift-box` | retail/gift | Wrapped Present | CC-BY |
| `shopping-cart` | retail/grocery, convenience, e-commerce | Shopping Cart | CC-BY |
| `sneakers` | retail/shoes, apparel | Sneakers - Game Ready - Textured (Mockup) | CC-BY |
| `dress-form` | retail/fashion, boutique, tailoring | Mannequin (1900s): M size | CC-BY |
| `sewing-machine` | retail/tailor, alterations, sewing | Vintage sewing machine | CC-BY |
| `engagement-ring` | retail/jewelry | Trilogy Custom Engagement Ring | CC-BY |
| `flower-bouquet` | retail/florist | Wrapped Flower Bouquet | CC-BY |
| `candles` | retail/candles, home decor, spa | Candles | CC-BY |
| `cordless-drill` | home/handyman, contractor | Cordless Drill | CC-BY |
| `claw-hammer` | home/handyman, carpentry | Hammer | CC-BY |
| `pipe-wrench` | home/plumbing | Pipe Wrench | CC-BY |
| `kitchen-faucet` | home/plumbing, kitchen & bath | kitchen tap | CC-BY |
| `saw-blade` | home/woodworking, carpentry, sawmill | Circular saw blade | CC-BY |
| `chainsaw` | home/tree service, arborist | Animated Chainsaw | CC-BY |
| `step-ladder` | home/painting, gutters, handyman | Fiberglass Step Ladder 6' (New) | CC-BY |
| `paint-roller` | home/painting | Simple Roller | CC-BY |
| `light-bulb` | home/electrician, lighting | Incandescent Light Bulb | CC-BY |
| `ac-units` | home/HVAC | AC Units | CC-BY |
| `fire-extinguisher` | safety/fire protection | Fire Extinguisher | CC-BY |
| `lawn-mower` | home/landscaping, lawn care | DZ Детализация 1 | CC-BY |
| `potted-plant` | garden/plants, florist, nursery | Potted Plant | CC-BY |
| `spray-bottle` | cleaning/janitorial, maid service | Spray Bottle | CC-BY |
| `vacuum-cleaner` | cleaning/house cleaning, carpet care | Vacuum cleaner | CC-BY |
| `washing-machine` | home/laundromat, appliance repair | Washing Machine | CC-BY |
| `sofa` | home/furniture, upholstery, interior design | Sofa | CC-BY |
| `house` | home/real estate, home builder | American House | CC-BY |
| `excavator` | construction/excavation, earthwork | Excavator digger 3d model | CC-BY |
| `tower-crane` | construction/general contractor | Tower Crane | CC-BY |
| `hard-hat` | construction/contractor, safety | Safety Helmet | CC-BY |
| `traffic-cone` | construction/roadwork, paving, traffic control | Traffic Cone | CC-BY |
| `solar-tracker` | energy/solar | Solar Panel | CC-BY |
| `wind-turbine` | energy/renewables | Wind Turbine | CC-BY |
| `box-truck` | logistics/moving, delivery | Box-truck | CC-BY |
| `cargo-van` | logistics/delivery, courier, mobile service | Van_001 | CC-BY |
| `semi-truck` | logistics/trucking, freight | Semi Truck | CC-BY |
| `scales-of-justice` | professional/law | Scales of Justice | CC-BY |
| `piggy-bank` | professional/finance, tax, savings | Piggy Bank | CC-BY |
| `umbrella` | professional/insurance | Elegant umbrella | CC-BY |
| `house-key` | home/real estate, rentals, locksmith | Key with Tag | CC-BY |
| `graduation-cap` | education/tutoring, school | Graduation Cap | CC-BY |
| `padlock` | security/locksmith, storage | Padlock & Key | CC-BY |
| `security-camera` | security/CCTV, alarm systems | Security Camera | CC-BY |
| `stethoscope` | health/medical clinic | Doctor's stethoscope | CC-BY |
| `pill-bottle` | health/pharmacy | Pill Bottle | CC-BY |
| `molar-tooth` | health/dental | Molar Tooth | CC-BY |
| `eyeglasses` | health/optometry, eyewear | Glasses | CC-BY |
| `kettlebell` | fitness/gym, trainer | Little Gym Stuff - Kettlebell | CC-BY |
| `boxing-glove` | fitness/boxing, MMA | boxing gloves💮📷 | CC-BY |
| `road-bike` | sports/bike shop | Custom Full Carbon Fibre Road Bike | CC-BY |
| `golf-bag` | sports/golf | Golf Bag | CC-BY |
| `tennis-racket` | sports/tennis, racket sports | Tennis Racket & Ball | CC-BY |
| `camping-tent` | outdoors/camping, outdoor gear | Tent_14_MB | CC-BY |
| `smartphone` | tech/phone repair, mobile | Smartphone | CC-BY |
| `laptop` | tech/computer repair, IT | Laptop | CC-BY |
| `drone` | tech/drone, aerial photo | Quadcopter drone | CC-BY |
| `camera` | media/photography | 1969 Japanese SLR Camera (Free Low-Poly) | CC-BY |
| `headphones` | tech/audio, music, gaming | Headphones | CC-BY |
| `studio-microphone` | tech/music, podcast, events | Microphone | CC-BY |
| `acoustic-guitar` | music/lessons, music store | Acoustic Guitar | CC-BY |
| `grand-piano` | music/piano lessons, music school | Grand Piano | CC-BY |
| `paint-palette` | arts/art classes, studio | Color Palette | CC-BY |
| `dog` | pets/dog grooming, vet, training | Labrador Dog | CC-BY |
| `horse` | animals/equestrian, stables | Horse | CC-BY |
| `teddy-bear` | family/childcare, toy store | teddy_bear | CC-BY |
| `tractor` | farm/agriculture | Tractor | CC-BY |

The live list is always `GET /contents/mock-factory/assets-3d/INDEX.json?ref=main` → `models[]`
(`id`, `trade`, `matchKeywords`, `title`, `sketchfabUrl`, `points`). Every id in this table is
already baked and works right away. An id whose `.bin` is missing (a fresh add that wasn't baked)
shows no 3D on the page; the board lists those under "not baked yet".

### 5.2 Choose: does a stockpile figure fit?
Use it only if **a stranger would recognise their trade from the figure in one second on a
phone.** Remember it is drawn in dots, with no colour: shape is all that counts. A wrench for a
plumber: yes. A gift box for a florist: no (use `flower-bouquet`). A car for a tyre shop: yes, or
`wheel-rim-tire`. If nothing fits, use `"model3d": null` and add a Tracker note
`stockpile gap: <trade>`. Never force a wrong-trade figure; the page looks finished without one.
`npm run mocks:check` (and the "Validate mock JSON" check) suggests ids whose keywords match the
mock's `trade`, and warns when the chosen figure's keywords don't.

### 5.3 Find a new model on Sketchfab (no login needed)

**Option A: the website.** These links already filter to *downloadable* and *allowed
licences* (CC Attribution, CC0), sorted by most-liked. Replace the word after `q=`:
```
https://sketchfab.com/search?features=downloadable&licenses=322a749bcfa841b29dff1e8a1bb74b0b&licenses=7c23a1ba438d4306920229c12afcb5f9&q=barber%20pole&sort_by=-likeCount&type=models
```

**Option B: the API (JSON, easier for you).** Run it once with `license=by`, then again with
`license=cc0`. Wait at least 1 second between calls; if you get HTTP 429, wait a minute.
```
GET https://api.sketchfab.com/v3/search?type=models&q=barber%20pole&downloadable=true&license=by&sort_by=-likeCount&max_face_count=300000&count=24
```
Each `results[]` item gives you: `name`, `uid`, `viewerUrl` (the link you'll add),
`license.label`, `faceCount`, `likeCount`, `user.displayName`, and
`thumbnails.images[]` (pick one about 640 px wide and **look at it** before choosing).

**What reads well as dots:** one solid object with a clear outline (a bottle, a tool, a chair, a
vehicle seen from the side). **What doesn't:** flat things (a phone screen, a pizza seen edge-on),
things whose look is only paint (a barber pole's stripes, a soccer ball's panels, a solar cell
grid: they become a plain post, a plain ball, a plain slab), scenes, packs of many items, people.

### 5.4 Check it before adding (every box must be yes)
```text
[ ] Licence is exactly "CC Attribution" or "CC0 Public Domain"
    (NOT NonCommercial / NoDerivs / ShareAlike / Standard / Editorial)
[ ] It is a free download (downloadable = true)
[ ] faceCount is 300,000 or less (the add refuses bigger ones)
[ ] It reads instantly as the trade by its SHAPE alone (see 5.3: shape, not paint)
[ ] Generic: no real brand names or logos in the title, tags or description (Fender, Rolex,
    Canon, Nikon, Cessna, Peterbilt, Sony, Starbucks…), no trademarked product shapes, no
    movie/game/meme characters or fan art
[ ] One object, not a room, scene, city or "pack"; no people
[ ] Not already in INDEX.json (compare sketchfabUid)
```
To double-check one model: `GET https://api.sketchfab.com/v3/models/<uid>` → `license.slug`
must be `by` or `cc0`, `isDownloadable` must be `true`, and read `tags` and `description` for
brand names.

### 5.5 Add it (one ops call; it re-checks the licence and refuses bad ones)
```
POST /actions/workflows/mock-factory-ops.yml/dispatches
{"ref":"main","inputs":{
  "task":"stockpile-add",
  "sketchfab_url":"https://sketchfab.com/3d-models/<name>-<uid>",
  "model_id":"barber-pole",
  "trade":"salon/beauty — barber",
  "match":"barber,barbershop,barber shop,haircut"}}
```
- `model_id`: a new short id, lowercase-hyphen, naming the object ("barber-pole", "bbq-grill").
- `trade`: a readable label. `match`: words that appear in mocks' `trade` text, comma-separated
  (plurals count automatically; end a word with `*` to match word starts, e.g. `tattoo*`).
- The workflow re-checks the licence, downloads the model into a temporary folder (never into the
  repo), bakes 40,000 dots, and commits **only** `assets-3d/points/<model_id>.bin` and the INDEX
  entry to `main`. CC-BY credits are written for you and shown in the page footer. It needs Ju's
  `SKETCHFAB_API_TOKEN` repo secret (the board shows whether it's set). Without it the entry is
  added but not baked: run `{"task":"stockpile-fetch","model_id":"<id>"}` once the secret exists.
- If it refuses, the run says why in plain words; pick another model.

### 5.6 Use it, check it, tune it
1. Set `"model3d": "barber-pole"` and `"model3dTrade": "salon/beauty — barber"` in the
   mock and PUT it.
2. The board's Live mocks table shows the id in the **3D** column once it's live. Open the page
   and look at the hero on a phone: does it read as their trade in one second?
3. **Facing the wrong way, too big or too small?** This is the one hand edit allowed in
   `assets-3d/INDEX.json`: change that figure's `view`, then PUT the file with its `sha`:
   ```json
   "view": { "rotationY": 35, "scale": 0.9, "yOffset": -0.2 }
   ```
   `rotationY` = degrees to turn it so its best side faces the visitor (0–359; every figure
   already has a chosen value). `scale` = size multiplier (0.6–1.4). `yOffset` = move down (−) or
   up (+), −1 to 1. The page applies `view` live; nothing is re-baked. Don't change any other field.
4. **A figure looks wrong in itself** (a ground plane, lying on its side)? Don't edit it: tell Ju.
   Re-baking with fixes (`bake` in the INDEX entry) is a job for someone with a shell.

---

## Part 6 — Pre-send checklist + sending (auto-send policy)

Ju's policy (2026-11-29): **you send the mock yourself, but only when every item below
passes.** If any item fails, don't send: fix it, or tell Ju exactly which item failed.

```text
PRE-SEND CHECKLIST (all must be YES)
[ ] 1. The lead is Tier 1 (a direct ask) with a real public contact channel (lead.contactMethod)
[ ] 2. Not already sent (Tracker), and they haven't declined or asked not to be contacted
[ ] 3. _meta.doNotSend is null/absent (the board's "Send?" column shows ✅, not 🚫)
[ ] 4. RESULTS FILE: GET https://boro-mocks.vercel.app/_report.json → your slug has
       "status": "live", the "url" you will send, and "doNotSend": null; and GET <url> returns 200
[ ] 5. The page HTML contains the businessName and the line
       "Free mock concept by Boro Websites — not a live website."
[ ] 6. businessName is spelled exactly as they write it
[ ] 7. Every shown fact (phone, address, hours, services, about) has a source in
       _meta.builtFrom; nothing in fieldGaps says "confirm before any send"
[ ] 8. The mock has no errors and no warnings about missing files (board)
[ ] 9. Timing follows the playbook's post+20min rule (lead.postDate) and normal hours
```

**Sending.**
- Use the channel and handle in `lead.contactMethod`.
- Write the Step 2 message from your locked playbook: lead with **their reason** (what they
  asked for), then "I made you a free mock: <link>".
- **No pricing in this message.** The $450 build and $225 deposit come only after they reply.
- One message per lead, at a human pace, never a bulk blast.

**After sending:** log it in the Tracker (sent date and time, channel, link), then tell Ju:
"Sent [business] their mock: <link>".

---

## Part 7 — The two ways to publish: one command, or the GitHub API

Both routes publish the same way: the JSON lands on `main`, and Vercel deploys it.

### Route A — you have a shell: ONE command
```bash
git clone https://github.com/savannah-io/taylorscollisions1.git && cd taylorscollisions1/mock-factory
npm ci                                   # once per clone
# write/edit mocks/<slug>.json (+ generated/<slug>-hero.webp), then:
npm run mock -- mocks/<slug>.json        # ONE mock:  validate → build → safety audit →
                                         #   commit + push to main → wait until live → print its link
npm run mocks:batch                      # EVERY mock: same, prints the whole link list
```
- The command stops early, publishing nothing, if your JSON is invalid. It prints each
  problem in plain words.
- It commits **only** `mocks/`, `generated/`, `assets-3d/` and `config/`, and pushes to `main`.
  Run it on branch `main` (`git checkout main && git pull`).
- When it ends, the results file `https://boro-mocks.vercel.app/_report.json` already shows
  your commit live. Use it to verify the link before the DM.
- `npm run mocks:check` validates only, instantly. `npm run mocks:status` prints the status
  board in the terminal.

### Route B — GitHub API only (no shell)

Base `https://api.github.com/repos/savannah-io/taylorscollisions1`. Send headers
`Authorization: Bearer <your token>` and `Accept: application/vnd.github+json`.

| Do | Call |
|---|---|
| **Read a file** (you need its `sha` to update or delete it) | `GET /contents/<path>?ref=main` → `content` (base64), `sha` |
| **Create a file** | `PUT /contents/<path>` `{"message":"mocks: add <slug>","content":"<base64>","branch":"main"}` |
| **Update a file** | Same PUT **plus** `"sha":"<current file sha>"` |
| **Delete a file** | `DELETE /contents/<path>` `{"message":"mocks: remove <slug>","sha":"<file sha>","branch":"main"}` |
| **Run an ops task** | `POST /actions/workflows/mock-factory-ops.yml/dispatches` `{"ref":"main","inputs":{"task":"…", …}}` → 204 |
| Latest ops run | `GET /actions/workflows/mock-factory-ops.yml/runs?per_page=1` → `status`, `conclusion`, `html_url` |
| Checks on a commit | `GET /commits/<sha>/check-runs` → names "Validate mock JSON" / "Live status" → `conclusion` |
| A check's problems | `GET /check-runs/<id>/annotations` → `path`, `title`, `message` |
| The status board | `GET /issues/8` → `body` (or `GET /issues?labels=mock-factory-status&state=open`) |
| Vercel's deploy state | `GET /commits/<sha>/status` → statuses whose `context` contains "Vercel" |
| A file's history | `GET /commits?path=<path>&sha=main` |

**Notes.**
- `<path>` always starts with `mock-factory/`, e.g. `mock-factory/mocks/tasties.json`.
- `content` is the base64 of the raw file: the JSON text, or the image bytes. No `data:` prefix.
- A PUT's response gives `commit.sha`. That's the commit to watch checks on.
- **409 / "sha does not match"** means the file changed since you read it. GET it again,
  reapply your change, and PUT.
- **Image + JSON:** upload the image first, then the JSON. Each PUT is its own commit and
  deploy, which is fine.

**Ops tasks:** `status` · `validate` · `remove-mock` (slug) · `rename-mock` (slug, new_slug) ·
`stockpile-add` (sketchfab_url, model_id, trade, match) · `stockpile-fetch` (optional model_id).

**gh CLI equivalents** (if you have it):
`gh api repos/savannah-io/taylorscollisions1/contents/mock-factory/mocks/x.json -X PUT -f message=… -f content="$(base64 -w0 x.json)" -f branch=main [-f sha=…]` ·
`gh workflow run mock-factory-ops.yml -R savannah-io/taylorscollisions1 -f task=remove-mock -f slug=x` ·
`gh run list -R savannah-io/taylorscollisions1 -w mock-factory-ops.yml -L 1` · `gh issue view 8 -R savannah-io/taylorscollisions1`.
Plain `git clone` / `commit` / `push` to `main` works too.

---

## Part 8 — Seeing what's going on

| Want to know | Look at |
|---|---|
| **Everything at once** | **Issue #8**: live links, "Send?" per mock, what's broken and why, warnings and tips, Vercel deploy state, whether the live site matches `main`, the 3D stockpile, and a copy-paste link list |
| Is my JSON valid? (≈30 s) | Check **"Validate mock JSON"** on your commit, plus its annotations |
| Is my change live? (1–3 min) | Check **"Live status"** on your commit (✓ = live). It waits up to 12 min |
| The links, right now | https://boro-mocks.vercel.app/_links.txt |
| Per-mock detail, right now | https://boro-mocks.vercel.app/_report.json → `commit`, `mocks[]` (`slug`, `status`, `url`, `doNotSend`, `errors`, `warnings`) |
| Did my ops task work? | Its run (`html_url`). The ✘ line explains failures in plain words |

**Is it live?** It is when the board says "In sync? ✅", and "Commit currently live" is your
commit or a later one. If someone pushed after you, the live commit is newer but still
includes your change, so check your slug's `status` in `_report.json`.
**The board refreshes** after every change (once it's live), after every ops task, and every
6 hours. For a refresh now, use ops `{"task":"status"}`.
**Your memory between sessions:** everything lives in GitHub. If you've lost context,
read issue #8, then this manual. The Tracker is your outreach log.

---

## Part 9 — Other jobs

| Job | How |
|---|---|
| **Edit anything on a mock** | GET the JSON → change the field(s) (Part 4.3) → PUT with `sha` |
| **Recolour / fonts / logo / hero / sections** | See Part 4.12 (one JSON edit each) |
| **Change the button text** | `ctaText` on one mock, or a trade default (4.10) |
| **Batch ("mock the new leads", up to 10)** | Part 3 for each. Bad files never block good ones. After the last PUT, wait for "Live status" ✓ on **that** commit, then copy the board's link list into the Tracker |
| **Rename a slug** (changes the link) | Ops `{"task":"rename-mock","slug":"old","new_slug":"new"}`. It renames the JSON, the slug inside, and the `generated/` files and paths. The old link stops working, so update the Tracker |
| **Take down** ("kill the mock for …") | Ops `{"task":"remove-mock","slug":"<slug>"}`. It deletes the JSON + `generated/<slug>-*`, commits, waits until live and refreshes the board. Done when `/<slug>/` shows "This mock isn't available" |
| **Restore a deleted mock** | `GET /commits?path=mock-factory/mocks/<slug>.json&sha=main` → the commit **before** the deletion → `GET /contents/mock-factory/mocks/<slug>.json?ref=<that sha>` → PUT that content (no `sha`) |
| **Mark "don't send"** | Set `_meta.doNotSend` to the reason. Clear it (null) when it's resolved |
| **Refresh the board** | Ops `{"task":"status"}` |
| **Re-validate everything** | Ops `{"task":"validate"}` |

---

## Part 10 — When something goes wrong

| You see | Do this |
|---|---|
| ✗ **Validate mock JSON** | Read its annotations: each names the file, field and fix. Fix, PUT again |
| Board "❌ Not live — needs fixing" | Same: fix the named field in that file |
| Board "⏳ latest commit not live yet", under 10 min | Wait (Vercel takes 1–3 min, plus queueing) |
| Still not live after 15 min / ✗ "Live status" "did not go live" | Board "Deploy" section: a Vercel failure means tell Ju with the details link (you can't see Vercel logs) |
| Board "⚠️ Setup needed" | Tell Ju (Vercel or `baseUrl` problem) |
| Warning: model "hasn't been downloaded yet" | Ops `stockpile-fetch`. If the secret isn't set, tell Ju; the page still works without 3D |
| Warning: heroImage / logo / photo "not found" | Upload the file at exactly that path, or set the field to `null` |
| Warning: `Unknown field "x" — did you mean "y"?` | Rename the field to `y` |
| An ops run failed | Open the run: the ✘ line says why |
| "Page removed before going live: …" | A safety check on the template failed (not your data). Tell Ju |
| Vercel "deployment blocked … commit author" | Tell Ju (happens if the repo is made private on Vercel's free plan) |

| Error contains | Fix |
|---|---|
| `isn't valid JSON (problem near line X, column Y)` | Missing comma, trailing comma, or curly “smart quotes”. Use straight `"` |
| `"services" needs at least 3 usable services` | Add their real services until there are 3+, each `{ "name", "blurb" }` |
| `is required and is missing or empty` | Fill that required field |
| `isn't a valid slug` / `file is named … but its slug is …` | Lowercase-hyphen slug, matching the file name |
| `rating must be the real Google rating as a number` | A number like `4.8` without quotes, or `null` |
| `These still have starter placeholder text: …` | Those essential fields need the business's real details (name, trade, town, headline, service names) |
| `Hidden because they still had starter placeholder text: …` | Not an error: those parts are hidden. Fill them with real info if you found it, or set them to null |
| `"…" is a … model, but this business's trade is …` | Change `model3d` to a model for their trade (Part 5), or null |
| `contains Taylor's phone number` (address/email/name) | Remove it. Taylor's details belong only in `taylors.json` |
| `already used by …` | Two files share a slug; change one |
| `isn't in the 3D stockpile` | Use an id from `INDEX.json`, or `null` |

---

## Part 11 — Ju's phrases → what you do

| Ju says | You do |
|---|---|
| (nothing: you found a new direct lead) | Part 3, then Part 6 |
| "mock [business]" | Part 3, then Part 6 |
| "mock the new leads" | Part 3 for every un-contacted Tier 1 lead in the Tracker's Hourly Leads tab (up to 10), then Part 6 for each |
| "kill the mock for [business]" | Ops `remove-mock` |
| "what's live?" / "status" | Read issue #8 (ops `status` first if it's old) |
| "change [thing] on [business]'s mock" | Part 9 · Edit (Part 4 for the field) |
| "don't send [business]" | Set `_meta.doNotSend` to the reason |
| "add a 3D model for [trade]" | Part 5.3 → 5.5 |

The full brief loop (Part 6, verbatim), the commented JSON example and the safety rules
are in `mock-factory/README-MOCK-FACTORY.md`.
