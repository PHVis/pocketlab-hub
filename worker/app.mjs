// Everything the Worker does, without Cloudflare-only imports, so test-worker.mjs can
// run it in Node. worker/index.mjs adds the email sender.

export const LABS = {
  hub: 'pocketlab (the main site)',
  '16s': '16S Workbench', '18s': '18S Workbench', '23s': '23S Workbench', '28s': '28S Workbench',
  rpob: 'rpoB Workbench', gyrb: 'gyrB Workbench', nifh: 'nifH Workbench', amoa: 'amoA Workbench',
  mcra: 'mcrA Workbench', pmoa: 'pmoA Workbench', its: 'ITS Workbench', its2: 'ITS2 Workbench',
  coi: 'COI Workbench', cytb: 'cytb Workbench', '12s': '12S Workbench', rbcl: 'rbcL Workbench',
  trnl: 'trnL Workbench', general: 'General / not sure',
};
export const KINDS = { bug: 'Problem', idea: 'Idea', question: 'Question', other: 'Other' };
const MAX_BODY = 32 * 1024;
// The licence texts in /licences/ are the same files every lab serves under /vendor/, so
// Google flags them as duplicates. Keep them out of search.
const NOINDEX = /^\/licences\//;
const EMAIL_RE = /^[^\s@<>()",;:\\]+@[^\s@<>()",;:\\]+\.[^\s@<>()",;:\\]+$/;

function notFound() {
  return new Response('Not found.', {
    status: 404,
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}

// Checks one submitted form. Returns { fields } or { error } (a short code the page shows).
export function readFeedback(form) {
  const get = (name, max) => String(form.get(name) ?? '').replace(/\r\n?/g, '\n').trim().slice(0, max);
  const kind = get('kind', 20);
  const lab = get('lab', 20);
  const message = get('message', 6000);
  const email = get('email', 200);
  const context = get('context', 600).replace(/\s+/g, ' ');
  if (!KINDS[kind]) return { error: 'kind' };
  if (!LABS[lab]) return { error: 'lab' };
  if (message.length < 5) return { error: 'message' };
  if (message.length > 5000) return { error: 'long' };
  if (email && !EMAIL_RE.test(email)) return { error: 'email' };
  return { fields: { kind, lab, message, email, context } };
}

function b64(text) {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/.{1,76}/g, '$&\r\n');
}

// A plain-text email in raw MIME form, as Cloudflare's EmailMessage expects.
export function buildFeedbackEmail({ kind, lab, message, email, context }, { from, to, now = new Date(), id = crypto.randomUUID() }) {
  const subject = `pocketlab feedback: ${KINDS[kind]} · ${LABS[lab]}`;
  const body = [
    `${KINDS[kind]} about ${LABS[lab]}`,
    '',
    message,
    '',
    '---',
    `Reply to: ${email || 'no email given'}`,
    `Browser: ${context || 'not shared'}`,
    `Sent: ${now.toISOString()}`,
  ].join('\n');
  const headers = [
    `From: pocketlab feedback <${from}>`,
    `To: ${to}`,
    ...(email ? [`Reply-To: ${email}`] : []),
    `Subject: =?UTF-8?B?${b64(subject).replace(/\r\n/g, '')}?=`,
    `Date: ${now.toUTCString()}`,
    `Message-ID: <${id}@${from.split('@')[1]}>`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=utf-8',
    'Content-Transfer-Encoding: base64',
  ];
  return headers.join('\r\n') + '\r\n\r\n' + b64(body);
}

async function handleFeedback(request, env, send) {
  const wantsJson = (request.headers.get('Accept') || '').includes('application/json');
  const reply = (status, code) => wantsJson
    ? Response.json({ ok: status < 400, error: status < 400 ? undefined : code }, { status })
    : new Response(null, { status: 303, headers: { Location: status < 400 ? '/feedback?sent=1' : `/feedback?error=${code}` } });

  if (request.method !== 'POST') return new Response('Method not allowed.', { status: 405, headers: { Allow: 'POST' } });
  // Only the feedback page on this site may post here.
  if (request.headers.get('Origin') !== `https://${env.APP_HOSTNAME}`) return reply(403, 'origin');
  if (Number(request.headers.get('Content-Length') || 0) > MAX_BODY) return reply(413, 'long');

  if (env.FEEDBACK_LIMIT) {
    const key = request.headers.get('CF-Connecting-IP') || 'unknown';
    const { success } = await env.FEEDBACK_LIMIT.limit({ key });
    if (!success) return reply(429, 'busy');
  }

  let form;
  try { form = await request.formData(); } catch { return reply(400, 'message'); }
  // Bots fill the hidden "website" field; pretend it worked and send nothing.
  if (String(form.get('website') ?? '') !== '') return reply(200);

  const { fields, error } = readFeedback(form);
  if (error) return reply(400, error);
  if (!env.FEEDBACK_TO || !env.FEEDBACK_FROM || !send) return reply(503, 'offline');
  try {
    await send(env, buildFeedbackEmail(fields, { from: env.FEEDBACK_FROM, to: env.FEEDBACK_TO }));
  } catch (err) {
    console.error('feedback email failed', err && err.message);
    return reply(502, 'offline');
  }
  return reply(200);
}

// The Worker never checks who is signing in. Requests for any hostname other than
// the production one are refused. `send(env, rawMime)` delivers a feedback email.
export function createHandler({ send } = {}) {
  return async function fetch(request, env) {
    if (!env.APP_HOSTNAME || new URL(request.url).hostname !== env.APP_HOSTNAME) {
      return notFound();
    }
    const url = new URL(request.url);
    // One address per page: send plain http to https.
    if (url.protocol === 'http:') {
      url.protocol = 'https:';
      return Response.redirect(url.toString(), 301);
    }
    if (url.pathname === '/api/feedback') {
      const response = await handleFeedback(request, env, send);
      response.headers.set('Cache-Control', 'no-store');
      response.headers.set('X-Content-Type-Options', 'nosniff');
      return response;
    }
    const asset = await env.ASSETS.fetch(request);
    const response = new Response(asset.body, asset);
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    response.headers.set('X-Frame-Options', 'DENY');
    if (NOINDEX.test(url.pathname)) response.headers.set('X-Robots-Tag', 'noindex');
    return response;
  };
}
