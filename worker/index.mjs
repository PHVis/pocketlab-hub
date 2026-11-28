function notFound() {
  return new Response('Not found.', {
    status: 404,
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}

// The Worker never checks who is signing in. Before launch, a Cloudflare Access
// application in front of pocketlab.fyi (apex only) decides who can see the page.
// Going public means deleting that Access application; no code change is needed.
// Requests for any hostname other than the production one are refused.
export function createHandler() {
  return async function fetch(request, env) {
    if (!env.APP_HOSTNAME || new URL(request.url).hostname !== env.APP_HOSTNAME) {
      return notFound();
    }
    const asset = await env.ASSETS.fetch(request);
    const response = new Response(asset.body, asset);
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    response.headers.set('X-Frame-Options', 'DENY');
    return response;
  };
}

export default { fetch: createHandler() };
