# MUSE.md — operating manual for the Boro Websites mock factory

**Who this is for:** Muse, Ju's assistant agent. You run this system entirely remotely,
through GitHub. You never need a terminal, a local copy, or access to Vercel.

**What it is:** each prospect is one JSON file in `mock-factory/mocks/`. Pushing that file
to the `main` branch of `savannah-io/taylorscollisions1` publishes it as a mock homepage at
`<live site>/<slug>/` within 1–3 minutes. **What's on `main` is what's live.**

**Start every session here:** the pinned issue **"📋 Mock factory — live status"**.
It tells you what's live, what's broken and why, and whether the site matches `main`.

---

## 0. Golden rules

1. **Only touch** `mock-factory/mocks/`, `mock-factory/generated/` and `mock-factory/config/`.
   Never edit `src/`, `scripts/`, `vercel.json`, `.github/`, or anything outside
   `mock-factory/`. That's the code and the live Taylor's Collision site. To change the 3D
   stockpile, use the ops workflow (§4, R8–R9), never edit `assets-3d/` by hand.
2. **Never invent.** Services, reviews, ratings, photos, hours and phone numbers come from
   the business's own public pages, or they are `null` / `[]`. Business contact details
   only: never a personal phone, a personal email or a headshot.
3. **The repository is public.** Everything in a JSON, including `lead` and `_meta`, can be
   read by anyone on GitHub. Write nothing there that isn't already public.
4. **Never send a mock to a prospect.** Ju approves every send.
5. **Never force-push or rewrite history.** Pushes to branches other than `main` don't go live.

---

## 1. Your access

API base: `https://api.github.com/repos/savannah-io/taylorscollisions1`.
Send `Authorization: Bearer <your token>` and `Accept: application/vnd.github+json`.

Your GitHub App (or token) needs these repository permissions:

| Permission | Why |
|---|---|
| Contents: **Read & write** | Create, edit and delete mock files (this is how you publish) |
| Actions: **Read & write** | Run the ops workflow; read run results |
| Issues: Read | Read the status board |
| Checks: Read · Commit statuses: Read | See ✓/✗ results and Vercel's deploy status on your commits |
| Metadata: Read | Required by GitHub |

Ju sets these up once (README-MOCK-FACTORY.md §2): the Vercel project, `baseUrl` in
`config/site.json`, and the `SKETCHFAB_API_TOKEN` repo secret. If the status board says
"Setup needed" or "secret not set", tell Ju. You can't fix those yourself.

---

## 2. See exactly what's going on

| Want to know | Look at | API |
|---|---|---|
| **Everything at once** | The pinned issue "📋 Mock factory — live status" | `GET /issues?labels=mock-factory-status&state=open` → `[0].body` |
| Is my JSON valid? (about 30 s after a push) | Check run **"Validate mock JSON"** on your commit | `GET /commits/{sha}/check-runs` → find `name == "Validate mock JSON"` → `conclusion` (`success`/`failure`). The problems are in `GET /check-runs/{id}/annotations` (`path`, `title`, `message`) |
| Is my change live yet? (1–12 min) | Check run **"Live status"** on your commit | Same call; `name == "Live status"`. `success` means your commit is live; `failure` gives the reason in the run summary and on the board |
| The live link list | `<live site>/_links.txt` | Plain `GET`, no token. One `slug → link` per line, then anything NOT LIVE and why |
| Detailed live state | `<live site>/_report.json` | `.commit` (what's live), `.mocks[]` → `slug`, `status` (`live`/`error`), `url`, `errors[]`, `warnings[]` |
| The live site address | The board's "Live site" row, or `mock-factory/config/site.json` → `baseUrl` | `GET /contents/mock-factory/config/site.json?ref=main` (base64 `content`) |
| Did Vercel build my commit? | The board's "Deploy" section | `GET /commits/{sha}/status` → statuses whose `context` contains "Vercel" |
| Did my ops task work? | The latest run of "Mock factory — ops" | `GET /actions/workflows/mock-factory-ops.yml/runs?per_page=1` → `status`, `conclusion`, `html_url` |
| What models can I use? | `mock-factory/assets-3d/INDEX.json` + the board's "3D stockpile" section | `GET /contents/mock-factory/assets-3d/INDEX.json?ref=main` → `.models[]` → `id`, `trade`, `title` |
| History of a mock | Commits that touched it | `GET /commits?path=mock-factory/mocks/{slug}.json&sha=main` |

**How to tell your change is live:** the board says "In sync? ✅", and "Commit currently live"
is your commit or a later one. Your slug is listed under "✅ Live mocks". If someone pushed
after you, the live commit is newer than yours but still includes your change, so check
your slug's `status` in `_report.json`.

**The board refreshes** after every push that touches `mock-factory/` (once that commit is
live), after every ops task, and every 6 hours. To refresh it now, run the ops task `status` (R13).

---

## 3. Make changes: the API calls you'll use

**Read a file** (you need its `sha` before you can update or delete it):
```
GET /contents/mock-factory/mocks/{slug}.json?ref=main
→ { "content": "<base64>", "sha": "<file sha>", ... }
```

**Create or update a file.** This is a commit to `main`, which is a deploy:
```
PUT /contents/mock-factory/mocks/{slug}.json
{ "message": "mocks: add {slug}",
  "content": "<base64 of the whole file>",
  "branch": "main",
  "sha": "<file sha — ONLY when updating an existing file>" }
→ response .commit.sha = your commit
```
Images work the same way: put the base64 of the image bytes in `content`.

**Delete a file:**
```
DELETE /contents/mock-factory/mocks/{slug}.json
{ "message": "mocks: remove {slug}", "sha": "<file sha>", "branch": "main" }
```

**Run an ops task** (no files to edit; the workflow commits for you):
```
POST /actions/workflows/mock-factory-ops.yml/dispatches
{ "ref": "main", "inputs": { "task": "remove-mock", "slug": "tasties" } }
→ 204. Then read GET /actions/workflows/mock-factory-ops.yml/runs?per_page=1
```
Tasks: `status`, `validate`, `remove-mock` (slug), `rename-mock` (slug, new_slug),
`stockpile-add` (sketchfab_url, model_id, trade, match), `stockpile-fetch` (optional model_id).

**gh CLI equivalents**, if you have it:
`gh api repos/savannah-io/taylorscollisions1/contents/<path> -X PUT -f message=… -f content="$(base64 -w0 file)" -f branch=main [-f sha=…]`,
`gh workflow run mock-factory-ops.yml -R savannah-io/taylorscollisions1 -f task=remove-mock -f slug=tasties`,
`gh run list -R savannah-io/taylorscollisions1 -w mock-factory-ops.yml -L 1`,
`gh issue list -R savannah-io/taylorscollisions1 -l mock-factory-status`.
Plain `git clone` / `commit` / `push` to `main` also works.

**Two files that belong together** (image + JSON): upload the **image first**, then the
JSON. Each PUT is its own commit and deploy, which is fine. One combined commit is
possible with the Git Data API (blobs → tree → commit → update `refs/heads/main`), but
it's never required.

---

## 4. Recipes: I want to…

| I want to… | Recipe |
|---|---|
| Make a new mock | R1 |
| Change anything on a mock (text, phone, hours, services…) | R2 |
| Add or replace the hero image | R3 |
| Add their logo or business photos | R4 |
| Change colours | R5 |
| Change button text / a trade's default button | R6 |
| Choose the 3D model | R7 |
| Add a new 3D model to the stockpile | R8 |
| Download stockpile model files | R9 |
| Do a batch (up to 10) | R10 |
| Rename a slug / fix a misspelled link | R11 |
| Take a mock down ("kill the mock for…") | R12 |
| Refresh the status board | R13 |
| Change site-wide settings | R14 |
| Bring back a deleted mock | R15 |

### R1 — Make a new mock
1. Read `mock-factory/mocks/_TEMPLATE.json` (it explains every field in `_comments`).
2. Build the JSON from the lead's **real public data**:
   - `slug`: the business name in lowercase with hyphens, e.g. `eclipse-studio`.
   - Required: `slug`, `businessName`, `trade`, `town`, `headline` (≤ ~45 characters), and
     `services` (at least 3 real ones, as `{ "name", "blurb" }`).
   - Unknown fields → `null` / `[]`. Replace or remove **every** `REPLACE…` value; any left
     over make the file fail.
   - You may delete the `_comments` block.
3. `PUT /contents/mock-factory/mocks/{slug}.json` (no `sha`, because it's a new file).
4. About 30 s later, check **"Validate mock JSON"** on your commit. ✗ → read the
   annotations, fix those fields, PUT again (now with the file's `sha`).
5. When **"Live status"** is ✓ (or the board shows your slug under Live mocks), the link is
   `<live site>/{slug}/`. Copy the line from `_links.txt` into the Master Tracker.

### R2 — Change anything on a mock
`GET` the file → change the field(s) → `PUT` the whole file back with its `sha`.

| Field | What changes on the page | Notes |
|---|---|---|
| `businessName` | Top-bar wordmark, headings, footer | Exactly as the business writes it |
| `headline` / `subHeadline` | Hero text | The last headline word gets the accent colour |
| `trade`, `town` | Hero badge, footer; `trade` also picks the default button | |
| `phone` | Click-to-call buttons everywhere | `null` removes all call buttons |
| `email`, `address`, `hours` | Footer, About card | `null` hides them |
| `services` | Services grid, the hero panel, the form's step-1 choices | 3–6 items |
| `whyUs` | The 3-point strip | `null` = Boro defaults (they describe the site, not the business) |
| `about` | About section | `null` hides the section |
| `rating` / `reviewCount` / `reviews` | Trust line, Reviews section | **Real verified numbers and texts only.** `null`/`[]` hides them |
| `colors`, `ctaText`, `heroImage`, `logoUrl`, `imageUrls`, `model3d` | See R3–R7 | |
| `lead`, `_meta` | Nothing (never shown on the page) | Still public on GitHub |

### R3 — Hero image
1. Generate it with the README §8a prompt formula (landscape, about 1920×1080, no text,
   no faces in focus).
2. `PUT /contents/mock-factory/generated/{slug}-hero.webp` with the image bytes as base64.
   To replace an existing image, include its `sha`.
3. Set `"heroImage": "generated/{slug}-hero.webp"` in the JSON and PUT it.
- To remove the image: set `heroImage` to `null` and DELETE the image file.

### R4 — Logo or the business's own photos
- Logo: save it as `generated/{slug}-logo.png` (or `.webp`/`.svg`) and set
  `"logoUrl": "generated/{slug}-logo.png"`. It replaces the text wordmark.
- Photos (**their** premises, work or products; never a headshot or a stock photo): save
  them as `generated/{slug}-photo-1.webp`, `-photo-2.webp`… and list them in `imageUrls`.
  Up to 6 are shown, in a gallery.
- Web links don't work in these fields. Always upload the file into `generated/`.

### R5 — Colours
`"colors": { "primary": "#0E2D46", "accent": "#E04529" }`. Use hex values, from their
logo or site. One of the two is fine; `null` = Boro navy and gold. Text contrast is
adjusted automatically.

### R6 — Button text
- One mock: `"ctaText": "Book a table"`.
- Default for a whole trade: edit `mock-factory/config/trade-defaults.json`. Copy an
  existing entry and change `category`, `match` keywords, `ctaText`, `ctaTarget`
  (`quote` / `services` / `visit`), `servicesTitle` and `formTitle`. **Entries are matched
  top to bottom**, so put specific trades above `retail` (which matches "shop").

### R7 — The 3D model
- Read `assets-3d/INDEX.json` (or the board) and pick an `id` that reads **instantly** as
  their trade at phone size. Set `"model3d": "<id>"` and `"model3dTrade": "<its trade>"`.
- Nothing fits? Set `"model3d": null`, and log `stockpile gap: <trade>` in the Tracker.
  Never force a wrong-trade model.
- If the board says the model "hasn't been downloaded yet", the page simply has no 3D yet.
  See R9.

### R8 — Add a 3D model to the stockpile
1. On sketchfab.com, find a model that is a **free download** and licensed **CC0** or
   **CC Attribution (CC-BY)**. Never NonCommercial (NC), NoDerivatives (ND), or a paid model.
2. Run the ops task:
   ```
   {"ref":"main","inputs":{"task":"stockpile-add","sketchfab_url":"https://sketchfab.com/3d-models/...","model_id":"barber-pole","trade":"salon/beauty — barber","match":"barber,barbershop"}}
   ```
   The workflow re-checks the licence with Sketchfab and **refuses** anything not allowed.
   If the token secret is set, it also downloads and compresses the file.
3. Use `model_id` in a mock's `model3d`. Attribution is added to the page footer automatically.

### R9 — Download stockpile model files
Ops task `{"task":"stockpile-fetch"}` downloads every missing model; add
`"model_id":"<id>"` for just one. This needs Ju's `SKETCHFAB_API_TOKEN` repo secret; the
board says whether it's set.

### R10 — A batch (up to 10, "mock the new leads")
Do R1 for each lead. One bad file never blocks the others: the good ones go live, and the
bad one is listed under "Not live — needs fixing" with the reason. After the last push,
wait for "Live status" ✓ on your **last** commit, then copy the whole link list from the
board (or `_links.txt`) into the Tracker.

### R11 — Rename a slug (changes the link)
Ops task `{"task":"rename-mock","slug":"mugsys-coffee-co","new_slug":"mugsys"}`. It renames
the file, the `slug` inside, and the `generated/` files and their paths. The **old link
stops working**, so update the Tracker.

### R12 — Take a mock down ("kill the mock for [business]")
Ops task `{"task":"remove-mock","slug":"<slug>"}`. That deletes the JSON plus its
`generated/` files, commits, waits until live and refreshes the board. (Or DELETE
`mocks/{slug}.json` and each `generated/{slug}-*` file yourself.) Done when the board no
longer lists it and `<live site>/{slug}/` shows "This mock isn't available".

### R13 — Refresh the status board now
Ops task `{"task":"status"}`. It also runs automatically after pushes and every 6 hours.

### R14 — Site-wide settings (rare)
`mock-factory/config/site.json` holds:
- `baseUrl`: the live address. Change it only if Ju says the site moved.
- `defaultWhyUs`: the 3 default points.
- `defaultColors`: Boro navy and gold.
- `deployBranch`: leave as `main`.

### R15 — Bring back a deleted mock
`GET /commits?path=mock-factory/mocks/{slug}.json&sha=main` → take the commit **before**
the deletion → `GET /contents/mock-factory/mocks/{slug}.json?ref=<that sha>` → `PUT` that
content back (no `sha`, because the file no longer exists).

---

## 5. What you see → what to do

| You see | Do this |
|---|---|
| ✗ **Validate mock JSON** on your commit | Read its annotations. Each one names the file, field and fix. Fix it and push again |
| Board: "❌ Not live — needs fixing" | Same: fix the named field in that file and push |
| Board: "⏳ latest commit not live yet", for under 10 min | Wait; Vercel takes 1–3 min, plus queueing |
| Board: still not live after 15 min, **or** ✗ "Live status" with "did not go live" | Look at the board's "Deploy" section. A Vercel `failure`/`error` means tell Ju, with the details link (you can't see Vercel logs). No Vercel status at all means the project isn't connected: tell Ju |
| Board: "⚠️ Setup needed" | Tell Ju to finish README §2 (Vercel project + `baseUrl`) |
| Warning: model "hasn't been downloaded yet" | Run ops `stockpile-fetch` (R9). If the board says the secret isn't set, tell Ju |
| Warning: heroImage / logo / photo "not found" | Upload the file at exactly the path in the JSON, or set the field to `null` |
| Warning: `Unknown field "x" — did you mean "y"?` | Rename the field to `y` |
| An ops run failed | Open its `html_url`. The ✘ line says why in plain words |
| A live page looks wrong | Fix the JSON. Never edit code; if the template itself is wrong, tell Ju |
| Vercel says "deployment blocked … commit author" | Tell Ju. It happens if the repo is made private on Vercel's free plan |

## 6. Error message → fix

| Message contains | Fix |
|---|---|
| `isn't valid JSON (problem near line X, column Y)` | Missing comma, trailing comma, or curly “smart quotes”. Use straight `"` |
| `"services" needs at least 3 usable services` | Add their real services until there are at least 3, each `{ "name", "blurb" }` |
| `is required and is missing or empty` | Fill that required field |
| `isn't a valid slug` | Lowercase letters, numbers, single hyphens; must match the file name |
| `rating must be the real Google rating as a number` | A number like `4.8` with no quotes, or `null` |
| `Still has template placeholder text in: …` | Replace every `REPLACE…` value listed |
| `contains Taylor's phone number` (or address/email/name) | Remove it. Taylor's details belong only in `taylors.json` |
| `already used by …` | Two files share a slug; give one a different slug |
| `isn't in the 3D stockpile` | Use an id from `INDEX.json`, or `null` |
| `Page removed before going live: …` | A template safety check failed, which isn't a data problem. Tell Ju |

## 7. Ju's phrases → what you do

- **"mock [business]"** → R1 (+R3 hero, R7 model) → wait for live → link + Step 2 draft to Ju.
- **"mock the new leads"** → R10 for every un-contacted pitchable lead in the Tracker's
  Hourly Leads tab, batch of up to 10.
- **"kill the mock for [business]"** → R12.
- **"what's live?" / "status"** → read the board (R13 first if it's old).
- **"change [thing] on [business]'s mock"** → R2–R7.

The full Part 6 loop, the field reference with a commented example, the hero prompt
formula and the licence rules are in `mock-factory/README-MOCK-FACTORY.md`.
