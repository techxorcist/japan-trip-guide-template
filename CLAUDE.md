# Trip Guide — Claude Code Instructions

## Project Overview
Mobile-first React PWA (Vite + Tailwind) that turns a Wanderlog trip plan into a day-by-day companion: itinerary, lodging, arrival guides, and cultural briefings for each day. Briefings can be enriched afterwards through **Briefing Threads**, short Q&A entries stored in git.

The repo ships with a fictional 3-day sample trip so the app runs before any import. `src/data/_wanderlog-meta.json` has `"version": 0` until the first real import.

## Data Files

Everything about the trip lives in `src/data/`. No trip facts belong in components.

- `trip.json` — trip name, timezone, calendar colour rules
- `itinerary.json` — one entry per day; **the trip start and end dates are derived from this file**
- `accommodations.json` — lodging, referenced from itinerary days by `id`
- `flights.json`, `rental-cars.json` — reference records (not rendered directly; surface what matters as itinerary activities)
- `cultural-briefings.json` — per-day briefings, keyed by date
- `guides.json` — step-by-step checklists for specific days (airport arrival, rail pass pickup), keyed by date
- `cultural-topics.json`, `phrases.json` — searchable etiquette reference and phrase guide
- `checklist.json` — pre-departure checklist
- `threads.json` — briefing threads
- `_wanderlog-meta.json` — import history

### Schemas

```jsonc
// trip.json
{
  "name": "Japan 2027",              // shown in the header, browser tab and installed app
  "shortName": "Japan",              // home-screen label, 12 characters or fewer
  "description": "…",
  "timezone": "Asia/Tokyo",          // IANA zone; decides which day counts as "today"
  "regionColors": [                  // first rule whose "match" prefixes the day's region wins
    { "match": "Tokyo", "color": "red" }
  ]
}
// colours: slate, sky, red, amber, emerald, violet, orange, teal, cyan, rose, indigo, lime

// itinerary.json — array, sorted by date, one entry per calendar day with no gaps
{
  "date": "YYYY-MM-DD",
  "dayOfWeek": "Monday",
  "region": "Tokyo - East Side",     // "City - Area", "City to City" for transfer days, "Travel" for flight days
  "accommodation": "hotel-id",       // id from accommodations.json for that night, or null
  "activities": [
    { "name": "Senso-ji", "time": "8:00 AM", "mapsQuery": "Senso-ji, Asakusa, Tokyo", "notes": "…" }
  ]                                  // only "name" is required
}

// accommodations.json — array
{
  "id": "kebab-case-id", "name": "…", "address": "…",
  "checkIn": "YYYY-MM-DD", "checkOut": "YYYY-MM-DD",
  "checkInTime": "3:00 PM", "checkOutTime": "11:00 AM",
  "confirmation": "…", "cost": "¥24,000", "notes": "…"   // unknown values are null
}

// flights.json — array
{
  "id": "sfo-hnd", "from": { "code": "SFO", "city": "San Francisco" }, "to": { "code": "HND", "city": "Tokyo" },
  "date": "YYYY-MM-DD", "departure": "11:05 AM", "arrival": "3:10 PM",
  "airline": "…", "flightNumber": "…", "confirmation": "…"
}

// rental-cars.json — array
{
  "id": "…", "name": "…", "pickupDate": "YYYY-MM-DD", "pickupTime": "…", "pickupAddress": "…",
  "dropoffDate": "YYYY-MM-DD", "dropoffTime": "…", "dropoffAddress": "…", "confirmation": "…", "cost": "…"
}

// cultural-briefings.json — object keyed by date
"YYYY-MM-DD": {
  "title": "Short theme for the day",
  "behavioral": ["…"],               // how to act: 3-5 items tied to that day's actual stops
  "practical": ["…"],                // logistics: 3-5 items
  "regional": ["…"],                 // optional: what differs in this region
  "insight": "One thing locals know" // a single string
}

// guides.json — object keyed by date
"YYYY-MM-DD": {
  "id": "haneda-arrival", "title": "…", "subtitle": "…", "timeBudget": "~30 minutes",
  "steps": [{ "id": "get-cash", "title": "…", "detail": "…", "items": ["…"] }],
  "notes": ["…"], "backup": "What to do if it goes wrong"
}
```

---

## Privacy Check (run before any workflow that writes trip data)

The template this project comes from is public. A copy made with **Use this template → Private** is safe; a fork is not, because a fork of a public repository is always public. Real trip data must never reach a public repository.

Before Workflow 1, 2, A, or B writes or pushes anything, run:

```bash
gh repo view --json nameWithOwner,visibility,isFork
```

- **`visibility` is `PUBLIC`**: stop. Tell the user that importing would publish their confirmation numbers and lodging. They should create a private copy from the template (README, "Get your own copy") and work there. Making the fork private is not an option; GitHub does not allow it.
- **`nameWithOwner` is `techxorcist/japan-trip-guide-template`**: stop. This is the template itself and must keep its sample data, whatever its visibility.
- **The command fails because there is no GitHub remote yet**: local edits are fine, but say that the repository must be private before the first push, and check again before pushing.
- **`PRIVATE` or `INTERNAL`**: continue.

## Workflow 1 — First Import (Wanderlog → app)

Use this when `_wanderlog-meta.json` has `"version": 0`, or when the user asks to set up their trip.

Wanderlog PDFs go in `data/` at the repo root. `*.pdf` is git-ignored, so they never get committed.

0. **Run the [Privacy Check](#privacy-check-run-before-any-workflow-that-writes-trip-data).** Do not read the PDF until it passes.
1. **Read the PDF(s)** with the Read tool. Extract dates, flights, lodging, daily activities, times, reservations, and car rentals. If something is ambiguous (a day with no lodging, an activity with no date), collect it as a question for the user. Do not guess.
2. **Present a summary before writing anything**: trip dates, the region for each day, lodging per night, and the open questions. Wait for the user's go-ahead.
3. **Write the logistics files**: `trip.json`, `itinerary.json`, `accommodations.json`, `flights.json`, `rental-cars.json`. This replaces all sample data.
   - One itinerary entry for every calendar day from departure to return, including travel days.
   - Give every region a colour rule in `trip.json`. One rule per city covers its sub-areas.
   - Set `timezone` to the destination's zone.
4. **Write `cultural-briefings.json`** with one briefing per itinerary day. Tie each item to that day's actual stops, region, and season; skip generic advice that would apply to any day. The **insight** should be something a guidebook would leave out. Flag anything you are unsure of in the summary so the user can check it.
5. **Write `guides.json`** for days that need a procedure: the arrival airport, a first rail pass or IC card purchase, a car pickup. Delete the sample guide.
6. **Tailor the reference content**:
   - `checklist.json` — add reservations that need printouts or advance tickets, packing for the season and regions, and remove items that do not apply (for example the driving permit if there is no rental car).
   - `cultural-topics.json`, `phrases.json` — these are generic Japan content; add entries the itinerary calls for and leave the rest.
7. **Clear `threads.json`** to `{}` if it holds anything from the sample.
8. **Update `_wanderlog-meta.json`**: `lastImport` (today), `sourceFile`, `version: 1`, and a one-line `notes` summary.
9. **Verify**: `pnpm validate && pnpm test && pnpm build`. Fix every error; read every warning.
10. **Commit**: `data: import Wanderlog export YYYY-MM-DD (v1)`.

## Workflow 2 — Re-import (plans changed)

Use this when the user provides a newer Wanderlog export.

0. Run the [Privacy Check](#privacy-check-run-before-any-workflow-that-writes-trip-data).
1. Read the PDF(s) and **diff against the current data files**.
2. **Present a summary** of additions, changes, and removals before modifying files.
3. Apply the changes:
   - **ADD** new days, activities, and lodging
   - **UPDATE** changed times, notes, confirmations, costs, ordering
   - **REMOVE** activities that are no longer in the PDF
   - **PRESERVE** anything added by hand that did not come from Wanderlog (reservation notes, tips, custom activity notes) unless the user confirms its removal
4. If days were added or a day's plan changed substantially, add or revise that day's briefing and tell the user which briefings changed. Add colour rules for new regions.
5. Bump `version` in `_wanderlog-meta.json` and summarise the change in `notes`.
6. `pnpm validate && pnpm test && pnpm build`.
7. Commit: `data: sync with Wanderlog export YYYY-MM-DD (vN)`.

The PDF is the source of truth for logistics (flights, lodging, times). It is not the source of truth for cultural content.

## Workflow 3 — Deployment Walkthrough

Use this when the user asks how to deploy, put the app on their phone, set the password, or fix a deployment. `docs/deploying.md` explains the design; this workflow produces the concrete steps.

1. **Read `docs/deploying.md`, `middleware.js`, and `vercel.json`** so the steps match what the project actually does.
2. **Look up Vercel's current documentation before giving any dashboard steps.** Menu names and defaults change; do not rely on memory. The relevant pages are under `https://vercel.com/docs`: `git` and `git/vercel-for-github` (connecting a repository), `environment-variables/managing-environment-variables`, `deployment-protection`, and `routing-middleware`.
3. **Find out where the user is**: is the repository pushed and private (the [Privacy Check](#privacy-check-run-before-any-workflow-that-writes-trip-data)), is it connected to a Vercel project, are the variables set, has a deployment happened since they were set? Ask what you cannot check.
4. **Give numbered steps for the remaining work only**, in the user's terms. Cover: connecting the repository (the Vercel GitHub App must be granted access to it), confirming the build settings Vercel detects (`pnpm build`, output `dist`), adding `BASIC_AUTH_USER` and `BASIC_AUTH_PASSWORD` for the environments they want reachable, redeploying so the variables take effect, and adding the site to the home screen.
5. **The user enters the password in Vercel themselves.** Never ask them to paste it into the conversation, and never write it to a file, a commit, or a command.
6. **Confirm the gate works**: the site must show a sign-in prompt in a private browser window and must reject a wrong password. If the repository is public, say so and stop until it is private.

Common problems: a sign-in prompt that accepts nothing means the password variable is missing for that environment or no deployment has happened since it was added; an old password still working means no redeploy; a repository missing from Vercel's import list means the GitHub App has not been granted access to it.

---

## Briefing Threads

Threads attach follow-up Q&A to a day's briefing. `threads.json` is keyed by date, then section:

```json
{
  "YYYY-MM-DD": {
    "section": [
      { "id": "YYYY-MM-DD-section-NNN", "author": "user|claude", "content": "markdown", "timestamp": "ISO8601" }
    ]
  }
}
```
Valid sections: `behavioral`, `practical`, `regional`, `insight`, `general`

### Workflow A — Direct Commit (Claude Code)

Use this when the user pastes a thread artifact, typically prefixed with "Add this thread artifact to the guide app:".

0. Run the [Privacy Check](#privacy-check-run-before-any-workflow-that-writes-trip-data)
1. Read `src/data/threads.json`
2. Parse the artifact — extract `date`, `section`, and `entries`
3. Convert any Markdown tables in entry content to stacked list format (see below)
4. Find or create the `date` → `section` path
5. Determine the next sequential ID (if the last is `-003`, the next is `-004`)
6. Append entries with ID and `timestamp` (current ISO 8601)
7. Write the file back with 2-space indentation
8. `pnpm validate`
9. Commit: `thread: YYYY-MM-DD section — short description`, then push so the deployment updates

### Workflow B — Inbox Artifact (Claude mobile → GitHub)

0. Run the [Privacy Check](#privacy-check-run-before-any-workflow-that-writes-trip-data)
1. Create `threads/inbox/{date}-{section}.json`:
```json
{
  "date": "YYYY-MM-DD",
  "section": "behavioral",
  "entries": [
    { "author": "user", "content": "Question text" },
    { "author": "claude", "content": "Response text" }
  ]
}
```
2. Commit and push. The GitHub Action (`process-threads.yml`) assigns IDs and timestamps and merges into `threads.json`.

`docs/claude-project-instructions.md` holds the prompt for a claude.ai Project that produces these artifacts.

---

## Rules

- **ALWAYS** summarise proposed data changes and get the user's go-ahead before an import writes files
- **ALWAYS** run `pnpm validate` before committing data changes
- **NEVER** modify existing thread entries, IDs, or timestamps — only append
- **NEVER** rewrite `cultural-briefings.json` outside the import workflows unless the user asks; follow-up material belongs in threads
- **NEVER** remove hand-added content during a re-import without confirmation
- **NEVER** commit Wanderlog PDFs, `.env` files, or the Basic Auth password
- **NEVER** write or push trip data to a public repository, a fork, or the template repository itself; run the Privacy Check first
- The data files contain confirmation numbers. Keep the repository private and the deployment behind Basic Auth (see README)
- Thread content supports Markdown (bold, lists, blockquotes). **NEVER** use Markdown tables in thread content — they collapse into unreadable text on mobile

### Mobile-Friendly Formatting

For phrase lists, vocabulary, or any structured data with 3+ columns, use the **stacked list** pattern:

```markdown
**Is there a recommended course?** — *おすすめのコースはありますか？* (oh-s(u)-s(u)-MEH no KOH-s(u) wah ah-ree-MAH-s(u) kah)

**What do you recommend today?** — *今日のおすすめは何ですか？* (kyoh no oh-s(u)-s(u)-MEH wah NAHN deh-s(u) kah)
```

One entry per line with a blank line between entries.

## Adapting the App

- **Trip name, timezone, calendar colours** — `src/data/trip.json`. To add a colour, add a full class string to `PALETTE` in `src/utils/regions.js` (Tailwind needs the complete class names in source).
- **A different country** — replace `cultural-topics.json` and `phrases.json`, set `timezone`, and adjust the phrase field names in `src/components/PhraseGuide.jsx` if the language is not Japanese.
- **New data checks** — `scripts/validate-data.js`, with tests in `tests/`.

## i18n

- UI strings go through `t()` with dot-path keys (`t('nav.today')`); `src/i18n/locales/en.json` is the complete set and other locales may be partial
- **NEVER** hardcode user-visible UI strings in components; add the key to `en.json` first
- Interpolation uses `{{variable}}`: `t('header.day', { dayNum: 5 })`
- To add a locale, create `src/i18n/locales/{code}.json` and register it in `src/i18n/LocaleContext.jsx`
- Trip content (briefings, threads, itinerary) is English only and is not translated by the app

## Tech Stack
- React 18 + Vite 5, Tailwind CSS 3 with `@tailwindcss/typography`
- `react-markdown` for thread content, `lucide-react` for icons
- pnpm for package management; `node --test` for tests (no test dependencies)
- Deploys to Vercel; `middleware.js` enforces Basic Auth
