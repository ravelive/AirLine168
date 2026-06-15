import assert from 'node:assert/strict';
import test from 'node:test';
import { once } from 'node:events';
import { createAppServer } from '../src/server.js';

function listen(server) {
  server.listen(0, '127.0.0.1');
  return once(server, 'listening').then(() => server.address().port);
}

test('serves the mobile web app shell', async () => {
  const server = createAppServer({ providers: [] });
  const port = await listen(server);

  try {
    const response = await fetch(`http://127.0.0.1:${port}/`);
    const html = await response.text();

    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /text\/html/);
    assert.match(html, /AirLine168 台灣機票比價/);
    assert.match(html, /name="viewport"/);
  } finally {
    server.close();
  }
});

test('returns normalized API search responses for the web UI', async () => {
  const provider = {
    capabilities: { provider: 'fake' },
    async search(input) {
      return [{
        provider: 'fake',
        origin: input.origin,
        destination: input.destination,
        durationMinutes: 180,
        price: { amount: '5000', currency: input.currency }
      }];
    }
  };
  const server = createAppServer({ providers: [provider] });
  const port = await listen(server);

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/search?origin=tpe&destination=nrt&departureDate=2026-08-01`);
    const payload = await response.json();

    assert.equal(response.status, 200);
    assert.equal(payload.input.origin, 'TPE');
    assert.equal(payload.offers[0].price.currency, 'TWD');
  } finally {
    server.close();
  }
});
