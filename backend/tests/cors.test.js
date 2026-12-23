const assert = require('node:assert/strict');
const { test } = require('node:test');
const express = require('express');
const cors = require('cors');
const { createCorsOptions } = require('../config/cors');

test('CORS responses support both production domains and authorized preflights', async (t) => {
  const app = express();
  app.use(cors(createCorsOptions({
    NODE_ENV: 'production',
    FRONTEND_URL: 'https://preview.example.com/, https://other.example.com/',
  })));
  app.get('/api/health', (req, res) => res.json({ success: true }));
  const server = await new Promise(resolve => {
    const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
  });
  t.after(() => new Promise(resolve => server.close(resolve)));
  const url = `http://127.0.0.1:${server.address().port}/api/health`;

  for (const origin of [
    'https://www.corece-cmr.org',
    'https://corece-cmr.org',
    'https://preview.example.com',
    'https://other.example.com',
  ]) {
    await t.test(`allows ${origin}`, async () => {
      const response = await fetch(url, { headers: { Origin: origin } });
      assert.equal(response.status, 200);
      assert.equal(response.headers.get('Access-Control-Allow-Origin'), origin);
      assert.match(response.headers.get('Vary'), /Origin/);
      assert.deepEqual(await response.json(), { success: true });

      const preflight = await fetch(url, {
        method: 'OPTIONS',
        headers: {
          Origin: origin,
          'Access-Control-Request-Method': 'POST',
          'Access-Control-Request-Headers': 'authorization,content-type',
        },
      });
      assert.equal(preflight.status, 204);
      assert.equal(preflight.headers.get('Access-Control-Allow-Origin'), origin);
      assert.match(preflight.headers.get('Access-Control-Allow-Methods'), /POST/);
      assert.match(preflight.headers.get('Access-Control-Allow-Headers'), /Authorization/);
      assert.match(preflight.headers.get('Access-Control-Allow-Headers'), /Content-Type/);
    });
  }

  for (const origin of ['https://unrelated.example.com', 'https://corece-cmr.org.attacker.example', 'http://localhost:5173', 'null']) {
    const response = await fetch(url, { headers: { Origin: origin } });
    assert.equal(response.headers.get('Access-Control-Allow-Origin'), null);
  }
  const response = await fetch(url);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { success: true });
});

test('production domains work without environment configuration; development keeps local access', () => {
  const check = (options, origin, expected) => options.origin(origin, (error, allowed) => {
    assert.equal(error, null);
    assert.equal(allowed, expected);
  });
  for (const origin of ['https://www.corece-cmr.org', 'https://corece-cmr.org']) {
    check(createCorsOptions({ NODE_ENV: 'production' }), origin, true);
  }
  check(createCorsOptions({ NODE_ENV: 'development' }), 'http://localhost:5173', true);
  check(createCorsOptions({ NODE_ENV: 'development' }), 'http://127.0.0.1:5173', true);
  check(createCorsOptions({ NODE_ENV: 'production', FRONTEND_URL: '*' }), 'https://unrelated.example.com', false);
});
