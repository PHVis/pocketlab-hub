# Hub maintenance

> **Private since 15 December 2026.** All pocketlab sites (pocketlab.fyi and every lab subdomain) sit behind one Cloudflare Access app, "pocketlab (private)", that lets in only the owner's email via a one-time PIN. Anything below that calls the site public describes the 30 November to 15 December 2026 launch period. To make it public again, delete that Access app in Zero Trust: no code change or redeploy is needed. Never add sign-in code to the site.

- Production is `https://pocketlab.fyi`, Cloudflare Worker `pocketlab-hub`, static
  files in `public/` (no build step).
- Never add sign-in checks to the site code. The hub and all labs are public (launched
  30 November 2026, version 1.0). If a page ever needs to be private again, use a
  Cloudflare Access app on that exact hostname, never `*.pocketlab.fyi`.
- Keep `assets.run_worker_first: true`, `workers_dev: false`, `preview_urls: false`.
- Run authenticated Cloudflare commands via
  `/Users/pranverahiseni/Documents/Cloudflare/cloudflare/cloudflare-agent <command>`.
  Never print the credential or store it in files.
- Run `npm test` after changes. The owner wants changes pushed straight to `main`.
