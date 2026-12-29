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

const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(10000) });
assert.equal(response.status, 400);
assert.equal((await response.json()).error?.code, 'OAUTH_STATE_INVALID');
console.log('Google callback accepted provider metadata and rejected unissued state.');
