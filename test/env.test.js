import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { loadEnvFile } from '../src/env.js';

test('loads local .env files without overwriting existing environment values', () => {
  const dir = mkdtempSync(join(tmpdir(), 'airline168-env-'));
  const env = { AMADEUS_CLIENT_ID: 'already-set' };

  try {
    const filePath = join(dir, '.env');
    writeFileSync(filePath, 'AMADEUS_CLIENT_ID=from-file\nAMADEUS_CLIENT_SECRET="secret"\n# ignored\n');

    assert.equal(loadEnvFile(filePath, env), true);
    assert.equal(env.AMADEUS_CLIENT_ID, 'already-set');
    assert.equal(env.AMADEUS_CLIENT_SECRET, 'secret');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
