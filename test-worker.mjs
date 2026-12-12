// Checks the Worker without Cloudflare: every public file is served for
// pocketlab.fyi without sign-in, and other hostnames are refused.
import assert from 'node:assert/strict';
import { readdirSync, statSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { createHandler, buildFeedbackEmail } from './worker/app.mjs';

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

// One address per page: http goes to https, and shared licence texts stay out of search.
const plain = await handle(new Request('http://pocketlab.fyi/feedback?lab=16s'), env);
assert.equal(plain.status, 301);
assert.equal(plain.headers.get('Location'), 'https://pocketlab.fyi/feedback?lab=16s');
assert.equal((await handle(new Request('https://pocketlab.fyi/licences/MAFFT-LICENSE.txt'), env)).headers.get('X-Robots-Tag'), 'noindex');
for (const path of ['/', '/about', '/feedback']) {
  assert.equal((await handle(new Request('https://pocketlab.fyi' + path), env)).headers.get('X-Robots-Tag'), null, path);
}

// Every local file the pages link to must exist, and every #anchor on the About page too.
const about = readFileSync(join(root, 'about.html'), 'utf8');
for (const page of ['index.html', 'about.html', 'feedback.html']) {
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

// Feedback: valid messages are emailed, everything else is refused without sending.
const sent = [];
const fbEnv = { ...env, FEEDBACK_FROM: 'feedback@pocketlab.fyi', FEEDBACK_TO: 'owner@example.org' };
const fbHandle = createHandler({ send: async (e, raw) => { sent.push(raw); } });
const post = (fields, headers = {}) => fbHandle(new Request('https://pocketlab.fyi/api/feedback', {
  method: 'POST',
  body: new URLSearchParams(fields),
  headers: { Origin: 'https://pocketlab.fyi', Accept: 'application/json', ...headers },
}), fbEnv);
const good = { kind: 'bug', lab: '16s', message: 'The tree button does nothing on Safari.', email: 'a@b.org', context: 'Safari 18' };

let res = await post(good);
assert.equal(res.status, 200);
assert.deepEqual(await res.json(), { ok: true });
assert.equal(sent.length, 1);
assert.match(sent[0], /^From: pocketlab feedback <feedback@pocketlab\.fyi>\r\nTo: owner@example\.org\r\nReply-To: a@b\.org\r\n/);
assert.match(sent[0], /Message-ID: <[^>]+@pocketlab\.fyi>/);
const body = Buffer.from(sent[0].split('\r\n\r\n')[1].replace(/\s/g, ''), 'base64').toString('utf8');
assert.match(body, /^Problem about 16S Workbench\n\nThe tree button does nothing on Safari\./);
assert.match(body, /Browser: Safari 18/);

res = await post(good, { Accept: 'text/html' });
assert.equal(res.status, 303);
assert.equal(res.headers.get('Location'), '/feedback?sent=1');

for (const [change, code] of [[{ kind: 'spam' }, 'kind'], [{ lab: 'xyz' }, 'lab'], [{ message: ' ' }, 'message'],
  [{ message: 'x'.repeat(5001) }, 'long'], [{ email: 'a@b.org\r\nBcc: c@d.org' }, 'email']]) {
  res = await post({ ...good, ...change });
  assert.equal(res.status, 400, code);
  assert.equal((await res.json()).error, code);
}
res = await post({ ...good, message: 'x'.repeat(5001) }, { Accept: 'text/html' });
assert.equal(res.headers.get('Location'), '/feedback?error=long');
assert.equal((await post(good, { Origin: 'https://evil.example' })).status, 403);
assert.equal((await post(good, { Origin: '' })).status, 403);
assert.equal((await post({ ...good, website: 'http://spam' })).status, 200);
assert.equal((await fbHandle(new Request('https://pocketlab.fyi/api/feedback'), fbEnv)).status, 405);
assert.equal((await fbHandle(new Request('https://16s.pocketlab.fyi/api/feedback', { method: 'POST' }), fbEnv)).status, 404);
assert.equal((await createHandler({ send: async () => { throw new Error('down'); } })(new Request('https://pocketlab.fyi/api/feedback', {
  method: 'POST', body: new URLSearchParams(good), headers: { Origin: 'https://pocketlab.fyi', Accept: 'application/json' },
}), fbEnv)).status, 502);
assert.equal((await createHandler()(new Request('https://pocketlab.fyi/api/feedback', {
  method: 'POST', body: new URLSearchParams(good), headers: { Origin: 'https://pocketlab.fyi', Accept: 'application/json' },
}), env)).status, 503);
const limited = await fbHandle(new Request('https://pocketlab.fyi/api/feedback', {
  method: 'POST', body: new URLSearchParams(good), headers: { Origin: 'https://pocketlab.fyi', Accept: 'application/json' },
}), { ...fbEnv, FEEDBACK_LIMIT: { limit: async () => ({ success: false }) } });
assert.equal(limited.status, 429);
assert.equal(sent.length, 2, 'only the two valid messages were emailed');
assert.match(buildFeedbackEmail({ ...good, email: '' }, { from: 'f@pocketlab.fyi', to: 't@x.org' }), /^(?![\s\S]*Reply-To)/);

console.log(`Worker OK: ${files.length} files served for pocketlab.fyi, other hosts refused.`);
