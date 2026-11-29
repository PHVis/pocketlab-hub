// Checks the Worker without Cloudflare: every public file is served for
// pocketlab.fyi without sign-in, and other hostnames are refused.
import assert from 'node:assert/strict';
import { readdirSync, statSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { createHandler } from './worker/index.mjs';

const root = new URL('./public/', import.meta.url).pathname;
const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p); else files.push('/' + relative(root, p));
  }
})(root);

const env = {
  APP_HOSTNAME: 'pocketlab.fyi',
  ASSETS: {
    async fetch(request) {
      let path = new URL(request.url).pathname;
      if (path === '/') path = '/index.html';
      // Cloudflare's default html_handling serves /about from about.html.
      if (!path.includes('.') && files.includes(path + '.html')) path += '.html';
      if (!files.includes(path)) return new Response('missing', { status: 404 });
      return new Response(readFileSync(join(root, path)), { status: 200 });
    },
  },
};
const handle = createHandler();

for (const f of files) {
  const res = await handle(new Request('https://pocketlab.fyi' + f), env);
  assert.equal(res.status, 200, f);
  assert.equal(res.headers.get('X-Content-Type-Options'), 'nosniff');
}
assert.equal((await handle(new Request('https://pocketlab.fyi/'), env)).status, 200);
for (const host of ['evil.example', 'pocketlab-hub.workers.dev', '16s.pocketlab.fyi', 'www.pocketlab.fyi']) {
  assert.equal((await handle(new Request(`https://${host}/`), env)).status, 404, host);
}

assert.equal((await handle(new Request('https://pocketlab.fyi/about'), env)).status, 200);

// Every local file the pages link to must exist, and every #anchor on the About page too.
const about = readFileSync(join(root, 'about.html'), 'utf8');
for (const page of ['index.html', 'about.html']) {
  const html = readFileSync(join(root, page), 'utf8');
  for (const [, ref, anchor] of html.matchAll(/(?:src|href)="(\/[^"#]*)(?:#([^"]*))?"/g)) {
    if (ref === '/') continue;
    const file = files.includes(ref) ? ref : ref + '.html';
    assert.ok(files.includes(file), `${page} links to missing ${ref}`);
    if (anchor && file === '/about.html') assert.ok(about.includes(`id="${anchor}"`), `${page} links to missing /about#${anchor}`);
  }
}
const css = readFileSync(join(root, 'styles.css'), 'utf8');
for (const [, ref] of css.matchAll(/url\("(\/[^"]+)"\)/g)) assert.ok(files.includes(ref), `styles.css links to missing ${ref}`);

console.log(`Worker OK: ${files.length} files served for pocketlab.fyi, other hosts refused.`);
