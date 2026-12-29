import assert from 'node:assert/strict';

// A random, unissued state must reach state validation without contacting Google.
const url = new URL('https://necprep-api.waglesameer5.workers.dev/api/auth/google/callback');
url.search = new URLSearchParams({
  state: crypto.randomUUID(),
  code: '4/synthetic',
  iss: 'https://accounts.google.com',
  scope: 'openid email profile',
  authuser: '0',
  prompt: 'consent',
  future: 'ignored',
});

const origin = 'https://lisensepreparation.samirwagle.com.np';
const options = { redirect: 'manual', signal: AbortSignal.timeout(10000) };
const redirect = await fetch(url, options);
assert.equal(redirect.status, 302);
const target = new URL(redirect.headers.get('location'));
assert.equal(target.origin, origin);
assert.equal(target.pathname, url.pathname);
for (const key of ['code', 'state', 'iss']) {
  assert.equal(target.searchParams.get(key), url.searchParams.get(key));
}
const response = await fetch(target, options);
assert.equal(response.status, 400);
assert.equal((await response.json()).error?.code, 'OAUTH_STATE_INVALID');

const session = await fetch(new URL('/api/auth/session', origin), {
  ...options, headers: { Origin: origin },
});
assert.equal(session.status, 200);
assert.equal(session.headers.get('access-control-allow-origin'), origin);
assert.equal(session.headers.get('access-control-allow-credentials'), 'true');
assert.match(session.headers.get('content-type'), /application\/json/);
console.log('First-party session route and Google callback passed.');
