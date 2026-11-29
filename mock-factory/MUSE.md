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
| This manual | `mock-factory/MUSE.md` (always read the copy on `main`) |

## Contents

- Part 1 — Add these rules to your own standing instructions
- Part 2 — How the system works
- Part 3 — Mock a lead: the procedure
- Part 4 — Every file you may change, and exactly how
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
  rebuilds the site (1–3 minutes). Every valid JSON becomes a full mock homepage, with the
  drag-to-rotate 3D model, hero image, services, demo form and so on. A file that's removed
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
  Tracker. If a mock exists, update it (Part 9 · Edit) rather than creating a second one.

### Step 1 — Collect their REAL public facts
Sources, in order: their own website → Google Business Profile → their Instagram/Facebook
pages → Yelp / local news / chamber listings → the lead post itself. Record each source URL
in `_meta.builtFrom`.

| Collect | Rule |
|---|---|
| Business name | Exactly as they write it (capitals, apostrophes) |
| Trade | Plain words: "Nail studio", "Soul food restaurant", "Boat dealer & marine service" |
| Town | "City, ST". Only the state known? Use the state and note it in `_meta.fieldGaps` |
| Phone / email | Public BUSINESS ones only. Personal or unverifiable → `null` |
| Address, hours | As published, else `null` |
| Services (3–6) | Their real services, menu sections or product types, from their pages, each with a one-line factual blurb. Prices only if they publish them |
| About | 2–3 factual sentences (founded when, known for what), else `null` |
| Rating / reviews | Only real, verified Google numbers and real review text, else `null` / `[]` |
| Colours | From their logo or site (hex), else `null` |
| Logo / photos | Only if you can save their real logo or their own business photos. Never a person |

Anything you couldn't find goes in `_meta.fieldGaps`, saying what's missing and why.
**If a missing fact means the mock shouldn't go out yet, set `_meta.doNotSend` to the reason.**

### Step 2 — Choose the slug
The business name in lowercase with hyphens, and nothing else: `Mugsy's` → `mugsys`,
`Cargo Mercantile` → `cargo-mercantile`. Check the board that it isn't taken.

### Step 3 — Choose the 3D model (Part 5)
Pick a stockpile id that reads **instantly** as their trade. If nothing fits, use `null` and add a
Tracker note `stockpile gap: <trade>` (and optionally Part 5.3 to add one).

### Step 4 — Generate and upload the hero image (Part 4.3)
Use the prompt formula filled in with their trade, their top service and their colour.
Upload it **first**, to `mock-factory/generated/<slug>-hero.webp`.

### Step 5 — Write the JSON and upload it
Start from `mock-factory/mocks/_TEMPLATE.json` (Part 4.2 explains every field). Replace every
`REPLACE…` value and delete the `_comments` block. Fill `lead` with the provenance:
platform, handle, verbatim ask, post URL, post date, `tier: 1`.
`PUT /contents/mock-factory/mocks/<slug>.json` (Part 7).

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
[ ] 3D model chosen (or null + "stockpile gap" note)
[ ] hero image generated + uploaded to generated/<slug>-hero.webp
[ ] JSON uploaded to mocks/<slug>.json
[ ] Validate mock JSON ✓   [ ] Live status ✓   [ ] link returns 200
[ ] logged in Master Tracker
[ ] Part 6 checklist → sent and logged  /  not sent: reason told to Ju
```

---

## Part 4 — Every file you may change, and exactly how

### 4.1 File map

| Path (inside `mock-factory/`) | What it is | You… |
|---|---|---|
| `mocks/<slug>.json` | One prospect's mock. **This is your main tool** | Create, edit, delete (Part 7) |
| `mocks/_TEMPLATE.json` | The copy-me starter, with field notes. Never built | Read only, copy from it |
| `generated/<slug>-hero.webp` | That mock's hero background image | Upload, replace, delete |
| `generated/<slug>-logo.png` (`.webp`/`.svg`) | Their logo (optional) | Upload, replace, delete |
| `generated/<slug>-photo-1.webp` … `-6` | Their own business photos (optional) | Upload, replace, delete |
| `config/trade-defaults.json` | Default button text and headings per trade | Edit (4.4) |
| `config/site.json` | Live address, default colours, default why-us points | Edit rarely (4.5) |
| `assets-3d/INDEX.json` | The 3D stockpile list | **Only** edit a model's `view` (5.6). Add models via ops |
| `assets-3d/models/*.glb` | 3D files | Never by hand; ops `stockpile-fetch` |
| `schema/business-schema.json` | The JSON contract | Read only |
| Everything else: `src/`, `scripts/`, `vercel.json`, `package*.json`, `.github/`, and anything outside `mock-factory/` | Code and the live Taylor's Collision site | **Never touch** |

File-naming rules for `generated/`: always start with the mock's slug and a hyphen. That's
how takedowns and renames find the files.

### 4.2 The mock JSON, field by field

| Field | Required? | Type / example | What it changes on the page | Rules |
|---|---|---|---|---|
| `slug` | **yes** | `"eclipse-studio"` | The link `/<slug>/` | Lowercase letters, numbers, single hyphens. **Must equal the file name** |
| `businessName` | **yes** | `"Eclipse Studio"` | Top-bar wordmark, headings, footer, favicon letter | Exactly as they write it |
| `trade` | **yes** | `"Nail studio"` | Hero badge, footer. Also picks the default button text (4.4) | Plain words |
| `town` | **yes** | `"Statesboro, GA"` | Hero badge, footer "service area" | "City, ST" |
| `headline` | **yes** | `"Nails that get booked, not just liked"` | Big hero headline. The **last word** is shown in the accent colour | Your copy, grounded in their own words. Aim for ≤ 45 characters. No factual claims you can't source |
| `services` | **yes, 3–6** | `[{"name":"Acrylic Sets","blurb":"Full sets from $45."}]` | Services grid, the hero side panel, the form's step-1 choices | Their real services. Over 6 = first 6 shown |
| `subHeadline` | no | text or `null` | Line under the headline | |
| `phone` | no | `"(912) 681-7777"` or `null` | Click-to-call buttons everywhere | Public business number only. `null` = no call buttons |
| `email` | no | text or `null` | Footer, quote section | Public business email only |
| `address` | no | text or `null` | Footer + About card (links to Google Maps) | |
| `hours` | no | `"Mon–Fri 8:30am–5:30pm"` or `null` | Footer + About card | As published |
| `whyUs` | no | `["…","…","…"]` or `null` | The 3-point strip | 3 TRUE points about them. `null` = Boro defaults (about the site) |
| `about` | no | text or `null` | About section | 2–3 factual sentences. `null` hides the section |
| `rating` | no | `4.8` or `null` | Stars trust line + reviews header | **Real verified Google rating only**, as a number |
| `reviewCount` | no | `37` or `null` | "37+ reviews" | Real count only, as a whole number |
| `reviews` | no | `["text"]` or `[{"text":"…","author":"Jordan P."}]` | Reviews section | Real review text only. `[]` hides the section |
| `heroImage` | no | `"generated/<slug>-hero.webp"` or `null` | Hero background | The file must exist. `null` or missing = theme-colour hero |
| `model3d` | no | `"nail-polish"` or `null` | Drag-to-rotate 3D model in the hero | A stockpile id (Part 5) |
| `model3dTrade` | no | `"salon/beauty — nails"` | Nothing (your note) | |
| `colors` | no | `{"primary":"#0E2D46","accent":"#E04529"}` or `null` | The whole colour scheme | Hex. Either one alone is fine. `null` = Boro navy + gold |
| `ctaText` | no | `"Book a table"` or `null` | Every call-to-action button + form title | `null` = the trade default |
| `logoUrl` | no | `"generated/<slug>-logo.png"` or `null` | Replaces the text wordmark in the top bar | Their real logo, saved in `generated/` |
| `imageUrls` | no | `["generated/<slug>-photo-1.webp"]` or `[]` | A photo gallery after About | Their OWN business photos only, saved in `generated/`. Never people |
| `lead` | no | object (below) | Nothing on the page | Provenance for you and the Tracker. Public on GitHub |
| `_meta` | no | `{"builtFrom":[],"fieldGaps":[],"doNotSend":null}` | Nothing on the page | `doNotSend` text blocks sending (Part 6) |

`lead` object: `platform` (Instagram/Facebook/…), `askerHandle`, `askerName`, `askQuote`
(verbatim, or null), `contactMethod` (exact channel + handle, as publicly given), `postDate`
(the date **they** posted, YYYY-MM-DD; it drives the send timing), `sourcePostUrl`
(never guessed), `tier` (`1`).

**Must-knows:** no comments in real JSON; use straight quotes `"`; no comma after the last
item; every `REPLACE…` placeholder must be gone; `null` (no quotes) for unknown.

### 4.3 Hero image (`generated/<slug>-hero.webp`)

**Prompt formula** (fill the brackets):
> "Wide hero background for a [trade] business website, [their main service in action, e.g. 'a nail tech finishing a gel manicure, close-up hands'], dramatic lighting like a high-end auto shop site, dark rich tones with [prospect's primary color] accents, clean uncluttered space on the left third for headline text, photorealistic, no text, no logos, no signage, no people's faces in focus."

Filled examples:
- Nail studio, lavender: *"… for a nail studio business website, a nail tech finishing a gel manicure, close-up hands, … dark rich tones with lavender (#A38EC7) accents, …"*
- Soul food restaurant: *"… for a soul food restaurant business website, golden fried chicken, collard greens and mac and cheese being plated in a warm kitchen, … dark rich tones with gold accents, …"*
- Boat dealer: *"… for a boat dealer business website, a bass boat cutting across a calm Georgia lake at golden hour, … dark rich tones with deep indigo (#130866) accents, …"*

**Spec:** landscape, about 1920×1080. `.webp` preferred; `.jpg`/`.png` are accepted (the build
compresses and makes a phone version). No text, no logos, no signage, no faces in focus, never
a fake storefront presented as theirs.
**Upload:** `PUT /contents/mock-factory/generated/<slug>-hero.webp` with the image bytes as
base64 (Part 7), *then* set `"heroImage": "generated/<slug>-hero.webp"` in the JSON.
**Replace:** PUT again, including the current file `sha`. **Remove:** set `heroImage` to
`null`, then DELETE the file.

### 4.4 `config/trade-defaults.json` (button text per trade)

Used when a mock's `ctaText` is `null`. Each entry matches the mock's `trade` text if
**any** keyword appears as a whole word (plurals count; `auto*` matches "automotive"). **The
first match wins**, top to bottom: keep specific trades above `retail` ("shop" is in many trades).

```json
{
  "category": "bakery",
  "match": ["bakery", "cake*", "cupcake", "pastr*", "donut"],
  "ctaText": "Order a cake",
  "ctaTarget": "quote",
  "servicesTitle": "Fresh from the oven",
  "formTitle": "Order a cake"
}
```
`ctaTarget`: `quote` scrolls to the demo form, `services` to the services/menu grid, `visit`
to the address and hours. To add a trade: GET the file, insert an entry like the one above
**before the `retail` entry**, then PUT it with its `sha`. The board's tips show when a trade
matched nothing.

### 4.5 `config/site.json` (rarely)
`baseUrl` (the live address: leave it unless Ju moves the site), `defaultColors`,
`defaultWhyUs` (the 3 points used when a mock's `whyUs` is null), `deployBranch` (leave as `main`).

---

## Part 5 — 3D models: find, check, add, use

The hero's drag-to-rotate 3D model comes from the **stockpile**, a list of licence-checked
Sketchfab models in `assets-3d/INDEX.json`. You **use** a model by putting its `id` in a
mock's `model3d`. You **add** a model with the ops workflow, which licence-checks it for you.

### 5.1 What's in the stockpile now

| id | Trade | Looks like |
|---|---|---|
| `auto-sedan` | auto / auto repair, body shop | Red 1980s sedan (fictional brand) |
| `auto-sedan-classic` | auto / auto repair | Classic sedan (fictional brand) |
| `marine-bass-boat` | marine / boat dealer, fishing | Bass fishing boat with outboard |
| `marine-motorboat` | marine / boat | Small motorboat with outboard |
| `marine-yacht` | marine / yachts, charters | Motor yacht |
| `nail-polish` | salon / nails | Red nail-polish bottle |
| `salon-chair` | salon / hair | Hairdressing chair |
| `barber-chair` | salon / barber | Vintage barber chair |
| `espresso-machine` | food / coffee | Commercial espresso machine |
| `coffee-cups` | food / coffee | Latte-art coffee cups |
| `fried-chicken` | food / soul food, chicken | Fried chicken drumstick |
| `food-cloche` | food / restaurant, catering | Silver serving cloche on a plate |
| `gift-box` | retail / gift, boutique | Red present with a gold ribbon |
| `toolbox` | contractor / handyman, tools | Rolling tool chest |
| `spray-bottle` | cleaning | Spray bottle |
| `kettlebell` | fitness / gym, trainer | Kettlebell |

The live list is always `GET /contents/mock-factory/assets-3d/INDEX.json?ref=main` → `models[]`
(`id`, `trade`, `title`, `sketchfabUrl`). The board's "3D stockpile" section shows which ids
are **downloaded**: an id that isn't downloaded yet simply shows no 3D on the page.

### 5.2 Choose: does a stockpile model fit?
Use it only if **a stranger would recognise their trade from the model in one second on a
phone.** A gift box for a gift shop: yes. A gift box for a florist: no. A car for a tyre
shop: yes. A kettlebell for a yoga studio: no. If nothing fits, use `"model3d": null` and
add a Tracker note `stockpile gap: <trade>`. Never force a wrong-trade model; the page
looks finished without one.

### 5.3 Find a new model on Sketchfab (no login needed)

**Option A: the website.** These links already filter to *downloadable* and *allowed
licences* (CC Attribution, CC0, Free Standard), sorted by most-liked. Replace the word after `q=`:
```
https://sketchfab.com/search?features=downloadable&licenses=322a749bcfa841b29dff1e8a1bb74b0b&licenses=7c23a1ba438d4306920229c12afcb5f9&licenses=72eb2b1960364637901eacce19283624&q=barber%20pole&sort_by=-likeCount&type=models
```

**Option B: the API (JSON, easier for you).** Run it once with `license=by`, then again with
`license=cc0`:
```
GET https://api.sketchfab.com/v3/search?type=models&q=barber%20pole&downloadable=true&license=by&sort_by=-likeCount&max_face_count=150000&count=24
```
Each `results[]` item gives you: `name`, `uid`, `viewerUrl` (the link you'll add),
`license.label`, `faceCount`, `likeCount`, `user.displayName`, and
`thumbnails.images[]` (pick one about 640 px wide and **look at it** before choosing).

**Search words by trade** (try 2–3; singular nouns work best):

| Trade | Try |
|---|---|
| Auto repair / body shop | sedan, car, pickup truck, hatchback (prefer fictional brands) |
| Tyres / wheels | tire, wheel rim |
| Boat dealer / marine | bass boat, motorboat, pontoon boat, center console boat, outboard motor |
| Nail salon | nail polish, nail polish bottle |
| Hair salon | salon chair, hairdressing chair, hair dryer, scissors |
| Barber | barber chair, barber pole, hair clipper |
| Coffee shop | espresso machine, coffee cup, latte |
| Restaurant (general) / catering | food cloche, plate, burger, pizza |
| Soul food / chicken / brunch | fried chicken, chicken wing, waffle |
| Bakery | cupcake, croissant, cake, bread loaf |
| BBQ | bbq grill, smoker grill, ribs |
| Gift shop / boutique | gift box, wrapped present, shopping bag, candle |
| Florist | flower bouquet, flower vase |
| Contractor / handyman | toolbox, power drill, hard hat |
| Plumbing / electrical / HVAC | pipe wrench, faucet · light bulb · air conditioner unit |
| Landscaping / lawn care | lawn mower, potted plant |
| Cleaning | spray bottle, mop bucket, vacuum cleaner |
| Fitness | kettlebell, dumbbell |
| Photography | camera |
| Pet grooming | dog, pet brush |

### 5.4 Check it before adding (every box must be yes)
```text
[ ] Licence is exactly "CC Attribution", "CC0 Public Domain" or "Free Standard"
    (NOT NonCommercial / NoDerivs / ShareAlike / Standard / Editorial)
[ ] It is a free download (downloadable = true)
[ ] It reads instantly as the trade at phone size (one clear object)
[ ] Generic: no real brand logos or names (Starbucks, BMW, Nike…), no movie/game
    characters or fan art, no ripped video-game assets
[ ] One object, not a room, scene, city or "pack" of many items
[ ] faceCount under ~150,000 (smaller loads faster on phones)
[ ] Textured and finished-looking (not a grey draft)
[ ] Not already in INDEX.json (compare sketchfabUid)
```
To double-check one model: `GET https://api.sketchfab.com/v3/models/<uid>` → `license.slug`
must be `by`, `cc0` or `free-st`, and `isDownloadable` must be `true`.

### 5.5 Add it (one ops call; it re-checks the licence and refuses bad ones)
```
POST /actions/workflows/mock-factory-ops.yml/dispatches
{"ref":"main","inputs":{
  "task":"stockpile-add",
  "sketchfab_url":"https://sketchfab.com/3d-models/<name>-<uid>",
  "model_id":"barber-pole",
  "trade":"salon/beauty — barber",
  "match":"barber,barbershop"}}
```
- `model_id`: a new short id, lowercase-hyphen, describing the object ("barber-pole", "bbq-grill").
- `trade`: a readable label. `match`: words that appear in mocks' `trade` text (used for hints).
- The workflow writes the attribution (shown automatically in the page footer for CC-BY),
  downloads and compresses the file if the Sketchfab token secret is set, commits to `main`,
  and refreshes the board. If it refuses, the run says why in plain words; pick another model.

### 5.6 Use it, check it, tune it
1. Set `"model3d": "barber-pole"` and `"model3dTrade": "salon/beauty — barber"` in the
   mock and PUT it.
2. The board's Live mocks table shows the id in the **3D** column once it's live.
3. **Not downloaded yet?** Run ops `{"task":"stockpile-fetch"}` (or add `"model_id":"<id>"`
   for one). This needs Ju's `SKETCHFAB_API_TOKEN` repo secret; the board shows whether it's set.
4. **Facing the wrong way, too big or too small?** This is the one hand edit allowed in
   `assets-3d/INDEX.json`: add or change that model's `view`, then PUT the file with its `sha`:
   ```json
   "view": { "rotationY": 90, "scale": 0.9, "yOffset": -0.2 }
   ```
   `rotationY` = degrees to turn it (0–359). `scale` = size multiplier (0.6–1.4).
   `yOffset` = move down (−) or up (+), −1 to 1. Don't change any other field.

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
| **Edit anything on a mock** | GET the JSON → change the field(s) (Part 4.2) → PUT with `sha` |
| **Recolour** | `colors` → `{"primary":"#…","accent":"#…"}` |
| **Change the button text** | `ctaText` on one mock, or a trade default (4.4) |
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
| `Still has template placeholder text in: …` | Replace every listed `REPLACE…` value |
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
