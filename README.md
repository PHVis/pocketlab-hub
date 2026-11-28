# pocketlab.fyi hub

The front page of pocketlab: browser-based molecular biology labs for learning.
It links to the labs (16S, 18S, ITS) and lists the ones still to come (COI, rbcL/matK).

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
- `worker/index.mjs` serves `public/` only for `pocketlab.fyi` and returns 404 for
  any other hostname. It has no sign-in code.
- `test-worker.mjs` checks every file is served for `pocketlab.fyi`, other hosts are
  refused, and every file the page links to exists.

There is no build step: edit `public/` directly.

## Who can see it (pre-launch)

Until launch, a Cloudflare Access self-hosted application named `pocketlab.fyi hub
(pre-launch)` covers the apex domain `pocketlab.fyi` only. It allows a single email
address by one-time PIN. It does not cover `*.pocketlab.fyi`, so 16S stays public and
18S keeps its own gate.

**To launch:** delete that Access application in Cloudflare Zero Trust
(Access > Applications). No code change or redeploy is needed.

## Deploy

From this folder on the Mac:

```sh
npm install
/Users/pranverahiseni/Documents/Cloudflare/cloudflare/cloudflare-agent npm run deploy
```

The wrapper supplies the Cloudflare credential from Keychain to that one command.
Never put the credential in source, Wrangler variables or frontend code.

## Adding a new lab

Copy the ITS card in `public/index.html`, add the lab's mark from the logo kit to
`public/img/`, give the card a `--lab` colour in `public/styles.css`, and update the
"Coming next" line. In both gel SVGs, replace the lab's dashed `ghost` outline with a
`band` (copy the ITS band and change its colour).
