# pocketlab.fyi hub

The front page of pocketlab: browser-based molecular biology labs for learning.
It links to the labs (16S, 18S) and lists the ones coming soon (ITS, COI, rbcL/matK).

Production URL: https://pocketlab.fyi (Cloudflare Worker `pocketlab-hub`)

## What is in here

- `public/` is the whole site: `index.html`, `styles.css`, the Manrope font
  (SIL Open Font License, `public/fonts/OFL.txt`), and the hub logo, icons, favicon
  and link-preview image from the pocketlab logo kit.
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

Move its card from "Coming soon" into the `.labs` grid in `public/index.html`, give it
the lab's mark from the logo kit (`public/img/`), and add its colours next to the 16S
and 18S ones at the top of `public/styles.css`.
