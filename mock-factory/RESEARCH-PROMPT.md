# RESEARCH-PROMPT.md — find everything for a mock

**When:** for every new direct lead, before writing its JSON (MUSE.md Part 3, Step 1).
**Goal:** fill as much of the mock as possible with the business's **real, public** information:
contact details, hours, services, short starter copy, logo, colours, their own photos, real
reviews and real claims. Everything you can't find stays empty, and the page hides it.

Copy the block below into your task, filling in the four `{…}` values, and run it.

```text
RESEARCH TASK — Boro mock for {BUSINESS NAME} in {TOWN, ST}
Lead source: {LEAD POST URL}  ·  Handle: {@HANDLE}  ·  Their words: "{THEIR ASK, VERBATIM}"

Find this business's REAL public information and fill mock-factory/mocks/<slug>.json, starting
from a copy of mock-factory/mocks/starter.json. Rules: only facts you can see on a public page;
record every source URL in _meta.builtFrom; anything not found → leave the starter placeholder
or set it to null (placeholders are hidden automatically; NEVER type fake info); note gaps in
_meta.fieldGaps. Business details only — no owner's personal phone/email/address, no people's
photos. If they've clearly closed, or it's a different business with the same name, stop and
tell Ju.

1. SEARCH, in this order (stop digging once a fact is confirmed by 2 sources or by their own page):
   a. Google: "{BUSINESS NAME}" {TOWN} · "{BUSINESS NAME}" {TOWN} phone · … hours · … address ·
      … menu / services / prices · … reviews
   b. Their Google Business Profile (Maps listing): name, category, phone, address, hours,
      website, rating + review count, photos, "from the business" description.
   c. Their own website (if any): About, Services/Menu, Contact, footer (email, socials,
      licence numbers), logo, brand colours, photos, "since" year, guarantees.
   d. Their social profiles — Instagram, Facebook, TikTok, Linktree: bio (services, booking info,
      hours, location), profile picture (often the logo), highlights/menus, posts showing
      their work/products/premises.
   e. Directories + news: Yelp, BBB, Chamber of Commerce, Nextdoor, local news / "now open"
      articles, state licence lookups (certifications), awards.
   f. The lead post itself: what they asked for, how they describe themselves (great for copy).

2. CAPTURE → JSON FIELD (fill every one you can):
   businessName (exact spelling) · trade (plain words) · town ("City, ST")
   phone (public business line) · email (public business email) · address (street, City, ST ZIP)
   hours → "hours": [{ "days": "Mon – Fri", "time": "9a – 6p" }, { "days": "Sun", "time": "Closed", "closed": true }]
         and "announcement.hours": "Mon–Fri · 9 AM – 6 PM"
   booking.closedDays (weekday numbers they're closed, 0=Sun…6=Sat) + booking.closedNote
   services: 3–6 of their REAL services/menu items, each { "name", "blurb" (one factual line,
         prices only if they publish them), "icon" }
   about (2–3 factual sentences: since when, known for what, who they serve) → also footer.about
   social: { instagram, facebook, tiktok, youtube, google, yelp } — their real profile URLs
   rating + reviewCount (Google, exactly as shown) + reviewsSource: "google"
   reviews: up to 3 real reviews, word for word, with first name + last initial and the stars
   press: news articles / features / 'best of' lists ABOUT them → "press": [{ name, href, quote }]
   prices: their published menu prices → services[].price ("From $40")
   CLAIMS — only if THEY publish them: years in business ("since 2010" → hero.eyebrow,
         process.numbers), warranties/guarantees, free estimates, licensed/insured, awards,
         certifications → hero.stats, process.numbers, process.promises, guarantee.badges,
         announcement.mobilePill, ctaBand.kicker

3. IMAGES (save into mock-factory/generated/, named <slug>-…):
   - LOGO: screenshot it from their website header, Google profile or Instagram profile picture.
     Crop tight to just the logo → <slug>-logo.png → "logo". (MUSE.md Part 4.6)
   - THEIR OWN PHOTOS of their work / products / premises / food / storefront (no people's faces
     in focus, nothing from other businesses, no stock photos):
       · the best wide one → hero.background.desktop (<slug>-hero.webp), the best tall one →
         hero.background.mobile — or generate the hero with the formula in MUSE.md Part 4.7
       · 3–6 more → "gallery": { "images": ["generated/<slug>-photo-1.webp", …] }
   - CERTIFICATION/AWARD badges they display (BBB, manufacturer certs, "Best of {town}") →
     guarantee.certifications [{ "image", "alt", "href" }]

4. LOOK: pick the VIBE from what they are and how they present themselves → "vibe":
   soft-luxe (nails, lashes, salons, spas, boutiques, bridal — feminine, soft) · editorial
   (luxury, fine dining, bars, jewellers) · bold (auto, trades, contractors, marine) · clean
   (medical, dental, legal, financial, cleaning, pro services) · warm (cafés, bakeries,
   restaurants, food, pets) · street (barbers, tattoo, gyms, streetwear) · studio (photo,
   video, tech, creative). Then COLOURS from their logo / sign / website → "theme": one of
   sky, blue, navy, teal, green, gold, boro, orange, red, burgundy, pink, purple, brown, charcoal, mauve, blush, plum, lavender, sage, terracotta, sand.
   Everyday words work (yellow → gold, lilac → lavender, dusty rose → mauve, maroon →
   burgundy…). Black/white/grey brand → charcoal. Can't tell → null (the vibe's colour). Exact
   hex → { "primary": "#…", "dark": "#…" }. Fonts come from the vibe — don't set them.

5. STARTER COPY (short, in THEIR voice, grounded in their own words — no invented facts):
   hero.headline: 3 short lines (≤ 12 letters each), e.g. ["Soul", "Food,", "Elevated."]
   hero.subheadline: 1 sentence — what they do + where, **bold** 2–4 key words
   hero.tagline: 3 short phrases from their offer, joined with " · "
   hero.eyebrow: "{Town}, {State} · Since {year}" (drop "Since…" if unknown)
   servicesSection.text, footer.title: one plain line each
   Pick model3d from assets-3d/INDEX.json that reads instantly as their trade (MUSE.md Part 5).

6. DELIVER: the filled JSON (validate it: every required field real, no essential placeholders),
   the image files, and a 3-line summary for Ju: what you found, what's missing, and any doubt
   (e.g. two different phone numbers) — put doubts in _meta.doNotSend until resolved.
```

## Quality bar: "done" looks like
- ✅ Real phone, address, hours, at least 3 real services, a vibe and a colour theme.
- ✅ A logo screenshot, OR a deliberate `null` because they have no usable logo.
- ✅ At least one image of their own (hero or gallery), OR a generated hero image.
- ✅ Every claim on the page has a source URL in `_meta.builtFrom`.
- ✅ The board shows the mock live with **no** "Hidden because they still had starter
  placeholder text" warning, unless you chose to leave those parts empty.

## Never
- Invent services, prices, years, reviews, ratings, awards or phone numbers.
- Use a person's photo, another business's photo, or a stock photo presented as theirs.
- Copy text from a competitor's site.
- Put anything in the JSON that isn't already public: the repo is public.
