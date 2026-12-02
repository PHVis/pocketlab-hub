import { EmailMessage } from 'cloudflare:email';
import { createHandler } from './app.mjs';

// Feedback goes out through Cloudflare Email Routing: FEEDBACK_EMAIL is the send_email
// binding, FEEDBACK_FROM an address on pocketlab.fyi, and FEEDBACK_TO the owner's
// verified inbox, kept as a Worker secret so it never appears in this repository.
async function send(env, raw) {
  await env.FEEDBACK_EMAIL.send(new EmailMessage(env.FEEDBACK_FROM, env.FEEDBACK_TO, raw));
}

export default { fetch: createHandler({ send }) };
