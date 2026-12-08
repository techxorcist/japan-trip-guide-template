# Deploying: how it fits together

This page explains what happens when the app goes online and why the project is set up the way it is. It deliberately has no click-by-click steps. Vercel's dashboard changes often, so ask Claude for current steps when you are ready to deploy (see [Getting step-by-step instructions](#getting-step-by-step-instructions)).

## How Vercel works

Vercel is a hosting service that watches a GitHub repository and publishes whatever is in it.

1. **You connect a repository.** Vercel reaches GitHub through an app you install on your GitHub account. You choose which repositories that app can see. For a repository under a personal account, only its owner can connect it, which is why you deploy your own copy and not someone else's.
2. **Every push triggers a build.** Vercel checks out the code and runs the same command you run locally, `pnpm build`. The result is the `dist/` folder: plain HTML, CSS, and JavaScript. Your trip data is compiled into that JavaScript. There is no server or database behind the app.
3. **The build is published as a deployment.** Each deployment is a frozen snapshot with its own address. Pushes to `main` become the **production** deployment, served at your project's main address. Pushes to any other branch become **preview** deployments at separate addresses, so you can look at a change before merging it.
4. **Settings live outside the code.** Values such as passwords are stored in the Vercel project as **environment variables** and handed to a deployment when it is created. Two consequences: the password never appears in the repository, and changing a variable has no effect until the next deployment.

So the day-to-day loop is: change the data, push to `main`, and a minute or so later the phone shows a "new content available" banner.

## What this project adds

A stock Vercel site is public: anyone with the address can open it. This app holds confirmation numbers and where you will be sleeping on which night, so it adds two separate locks. They protect different things, and you need both.

### Lock 1: the private repository protects the source

The data files in `src/data/` are in the repository in plain text. Keeping the repository private means only you, and the Vercel app you authorised, can read them. It does nothing for the published site.

This lock depends on how you made your copy. The template is public, so a copy made with **Use this template** and set to **Private** is safe. A **fork** is not: GitHub keeps forks of public repositories public and does not let you change that. If you forked, create a private copy from the template and move your work there before importing anything.

### Lock 2: the password gate protects the site

`middleware.js` at the top of the project is a small piece of code that Vercel runs in front of every request, before any file is served. It asks the browser for a username and password (HTTP Basic Auth, the browser's built-in sign-in box) and compares them with two environment variables:

- `BASIC_AUTH_USER`
- `BASIC_AUTH_PASSWORD`

If they match, the request goes through. If not, the visitor gets the sign-in prompt again.

Three details are worth knowing:

- **It fails closed.** If `BASIC_AUTH_PASSWORD` is not set, the gate rejects everyone, including you. A freshly connected project that shows only a sign-in box that never accepts anything is working as designed; it is waiting for the variables.
- **Variables are set per environment.** If you set them only for Production, preview deployments have no password and stay locked.
- **Icons are exempt.** The favicon and home-screen icons are served without the password so the phone can show them. They contain nothing about your trip.

Why not use Vercel's own password feature? Vercel has built-in Deployment Protection, but its password option is a paid add-on and is not available on the free plan. Its free option requires each visitor to have a Vercel account with access to your project, which does not suit a travel companion you may want to hand to the person you are travelling with. The gate in `middleware.js` works on the free plan and needs only a shared username and password.

Vercel's own protection can still be on at the same time, and for new projects it usually is for preview deployments. That is fine: previews then need a Vercel login and the production address needs only the app's password.

### What the locks do not cover

- **The phone keeps a copy.** The app installs to the home screen and stores itself for offline use. That is what makes it work in a tunnel or on a plane, and it also means the trip data is on the device. The phone's own lock screen is what protects it there.
- **Anyone past the gate sees everything.** There is one shared password and no per-person access. Share it only with people who should see the whole trip.
- **Basic Auth sends the password with each request.** Vercel serves everything over HTTPS, so it is encrypted in transit. Choose a password you do not use anywhere else.
- **Removing access means changing the password** and redeploying. Phones that already stored the app keep their offline copy until it is removed.

## The pieces in this repository

| File | Role |
| --- | --- |
| `middleware.js` | The password gate |
| `vercel.json` | Tells browsers not to cache the files that announce a new version, so updates reach the phone promptly |
| `vite.config.js` | Build settings and the home-screen app definition (name and icons, taken from `src/data/trip.json`) |
| `.github/workflows/process-threads.yml` | Optional: merges thread files pushed to `threads/inbox/`; each merge is a push, so it redeploys |

## Getting step-by-step instructions

When you are ready, open Claude Code in this project and say:

> Walk me through deploying this to Vercel.

Claude will look up Vercel's current documentation, check how far along you are (repository pushed, project connected, variables set), and give you steps that match what the dashboard looks like today. It will ask you to type the password into Vercel yourself and will not write it into any file.

Useful follow-ups:

- "The site keeps asking for a password and won't accept mine."
- "I changed the password and the old one still works."
- "How do I use my own domain name?"
- "How do I add it to my home screen on an iPhone?" (or Android)
