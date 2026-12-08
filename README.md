# Trip Guide

A phone-first companion app for a trip to Japan. You plan in Wanderlog; this turns the plan into a day-by-day guide with your itinerary, lodging, arrival checklists, and a cultural briefing for each day. It installs to your home screen and works offline.

It ships with a fictional 3-day Tokyo trip so you can see how it looks before loading your own.

## What you need

- [Node.js](https://nodejs.org) 20.11 or newer and [pnpm](https://pnpm.io)
- [Claude Code](https://claude.com/claude-code), which does the import
- A PDF export of your Wanderlog trip

## Get your own copy

Your copy will hold confirmation numbers and where you sleep each night, so it **must be a private repository**.

1. Click **Use this template → Create a new repository** at the top of this page.
2. Under visibility, choose **Private**.
3. Clone your new repository and work there.

**Do not fork this repository.** A fork of a public repository is always public and cannot be made private. Anything you import into it would be readable by anyone.

## Try it

```bash
pnpm install
pnpm dev
```

Open the address it prints. Narrow the browser window or use your phone on the same network; the layout is built for a phone.

## Load your trip

1. Export your trip from Wanderlog as a PDF and put it in a `data/` folder at the top of this project. PDFs are git-ignored, so they stay on your machine.
2. Start Claude Code in this folder and say:

   > Import my Wanderlog trip from data/

3. Claude reads the PDF, shows you a summary of the days, lodging, and anything it could not work out, and waits for your go-ahead.
4. It then replaces the sample data, writes a cultural briefing for each day, builds an arrival guide, and tailors the checklist.

When your plans change, export again and say "Re-import my Wanderlog trip". Claude shows you the differences first and keeps notes you added by hand.

The instructions Claude follows are in [`CLAUDE.md`](CLAUDE.md). Change them if you want briefings in a different style or with a different focus.

## Check your data

```bash
pnpm validate   # every day has a valid date, lodging references resolve, and so on
pnpm test
pnpm build
```

## Put it on your phone

The app is hosted on [Vercel](https://vercel.com), which rebuilds and republishes it every time you push to GitHub. The free plan is enough.

The data files hold your confirmation numbers, so two locks keep them private:

- **A private GitHub repository** keeps the source and data files from being read.
- **A password gate** (`middleware.js`) keeps the published site from being opened. It reads a username and password from two settings you add in Vercel, `BASIC_AUTH_USER` and `BASIC_AUTH_PASSWORD`. Until a password is set the site refuses every request. That is deliberate.

[`docs/deploying.md`](docs/deploying.md) explains how the pieces fit together and what the locks do and do not cover.

For the actual steps, open Claude Code in this folder and say:

> Walk me through deploying this to Vercel.

Claude checks Vercel's current documentation and gives you steps that match what you will see on screen. Once the site is up, open it on your phone, sign in, and use "Add to Home Screen".

Every push to `main` redeploys, and the app shows a refresh banner when new content is available.

## Asking follow-up questions

Each briefing section has a "Share with Claude" button that copies the context for that day. Paste it into a Claude conversation, talk the question through, and ask for a thread artifact; pasting that artifact into Claude Code adds the answer to the day in the app. Setup for the claude.ai side is in [`docs/claude-project-instructions.md`](docs/claude-project-instructions.md).

## Where things live

| Path | What it is |
| --- | --- |
| `src/data/trip.json` | Trip name, timezone, calendar colours |
| `src/data/itinerary.json` | One entry per day; the trip dates come from here |
| `src/data/accommodations.json` | Lodging |
| `src/data/cultural-briefings.json` | The briefing for each day |
| `src/data/guides.json` | Step-by-step checklists for specific days |
| `src/data/cultural-topics.json`, `phrases.json` | Etiquette reference and phrase guide |
| `src/data/checklist.json` | Pre-departure checklist |
| `src/data/threads.json` | Follow-up Q&A attached to briefings |
| `src/components/` | The UI |

Notes you type in the app and checklist ticks are stored on that device only.
