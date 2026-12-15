# pocketlab.fyi hub

> **Private since 15 December 2026.** All pocketlab sites (pocketlab.fyi and every lab subdomain) sit behind one Cloudflare Access app, "pocketlab (private)", that lets in only the owner's email via a one-time PIN. Anything below that calls the site public describes the 30 November to 15 December 2026 launch period. To make it public again, delete that Access app in Zero Trust: no code change or redeploy is needed. Never add sign-in code to the site.

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24698235.svg)](https://doi.org/10.5281/zenodo.24698235)

The front page of pocketlab: browser-based molecular biology labs for learning.
It links to all 17 labs: 16S, 18S, 23S, 28S, ITS, ITS2, COI, cytb, 12S, rbcL, trnL, rpoB, gyrB, nifH, amoA, mcrA and pmoA.

Production URL: https://pocketlab.fyi (Cloudflare Worker `pocketlab-hub`)

## What is in here

- `public/` is the whole site: `index.html`, `styles.css`, `gel.js` (pauses the
  looping gel animation), the same type as the lab sites (DM Sans for text, self-hosted under the SIL Open
  Font License in `public/fonts/`; Georgia for headlines; the system monospace for labels),
  and the hub logo, icons, favicon and link-preview image from the pocketlab logo kit.
- The page follows the lab sites' look: dark top bar, Georgia headlines, DM Sans text,
  white lab cards with a thin coloured top rule.
- The gel places each band by its real size on a log scale: 16S about 1,500 bp, 18S about
  1,800 bp, ITS about 600 bp. COI (658 bp) and rbcL (about 550 bp) are dashed outlines
  until those labs open. There is a wide SVG for desktop and a narrow one for phones.
- The alignment under "Why these genes" is illustrative, drawn as cross-stitch.
- `worker/app.mjs` serves `public/` only for `pocketlab.fyi` and returns 404 for
  any other hostname. It has no sign-in code. `worker/index.mjs` is the entry point and
  adds the email sender for feedback.
- `public/feedback.html` and `feedback.js` are the feedback form. It posts to
  `/api/feedback`, which checks the message and emails it to the owner through
  Cloudflare Email Routing (see "Feedback email" below). Labs link to
  `https://pocketlab.fyi/feedback?lab=<lab id>` so the lab is filled in.
- `test-worker.mjs` checks every file is served for `pocketlab.fyi`, other hosts are
  refused, and every file the page links to exists.

There is no build step: edit `public/` directly.

## Who can see it

Public since 30 November 2026, version 1.0. The pre-launch Cloudflare Access apps on the
hub and the labs were deleted that day; no Access app is left on the account.

## Deploy

From this folder on the Mac:

```sh
npm install
/Users/pranverahiseni/Documents/Cloudflare/cloudflare/cloudflare-agent npm run deploy
```

The wrapper supplies the Cloudflare credential from Keychain to that one command.
Never put the credential in source, Wrangler variables or frontend code.

## Feedback email

Messages from `/feedback` are emailed from `feedback@pocketlab.fyi` to the owner's inbox.
The inbox address is a Worker secret, `FEEDBACK_TO`, so it never appears in this
repository or on the site. Each visitor can send at most 5 messages a minute.

One-time setup, in the Cloudflare dashboard for `pocketlab.fyi`:

1. Email → Email Routing → enable it (Cloudflare adds the MX and SPF records).
2. Email Routing → Destination addresses → add the inbox and click the link in the
   verification email Cloudflare sends.
3. From this folder on the Mac:
   `/Users/pranverahiseni/Documents/Cloudflare/cloudflare/cloudflare-agent npx wrangler secret put FEEDBACK_TO`
   and type the same inbox address.

If `FEEDBACK_TO` is missing or sending fails, the form tells the visitor to try later.
For local testing, put `FEEDBACK_TO=you@example.org` in `.dev.vars` (ignored by git);
`wrangler dev` then prints the email instead of sending it.

## Adding a new lab

Copy the ITS card in `public/index.html`, add the lab's mark from the logo kit to
`public/img/`, give the card a `--lab` colour in `public/styles.css`, and update the
"Coming next" line. In both gel SVGs, replace the lab's dashed `ghost` outline with a
`band` (copy the ITS band and change its colour).
