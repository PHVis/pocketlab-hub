# Hub maintenance

- Production is `https://pocketlab.fyi`, Cloudflare Worker `pocketlab-hub`, static
  files in `public/` (no build step).
- Never add sign-in checks to the site code. Pre-launch privacy is a Cloudflare Access
  app on the apex `pocketlab.fyi` only; launching means deleting that app. Never widen
  it to `*.pocketlab.fyi` (16S is public, 18S has its own gate).
- Keep `assets.run_worker_first: true`, `workers_dev: false`, `preview_urls: false`.
- Run authenticated Cloudflare commands via
  `/Users/pranverahiseni/Documents/Cloudflare/cloudflare/cloudflare-agent <command>`.
  Never print the credential or store it in files.
- Run `npm test` after changes. The owner wants changes pushed straight to `main`.
