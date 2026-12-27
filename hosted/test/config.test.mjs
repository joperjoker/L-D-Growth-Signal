import test from 'node:test';
import assert from 'node:assert/strict';
import { verifiedShape } from '../src/config.js';
import sample from '../config.example.js';

test('No default credentials, missing settings, placeholders, wrong project and unexpected keys fail closed', () => {
  const synthetic = { projectId:'growth-signal-test', appId:'1:000:web:000', apiKey:'x'.repeat(25), authDomain:'example.invalid' };
  for (const input of [sample, undefined, {}, { ...synthetic, projectId:'other' },
    { ...synthetic, apiKey:'<source>' }, { ...synthetic, appId:'' }, { ...synthetic, authDomain:'https://example.invalid' },
    { ...synthetic, role:'reviewer' }, { ...synthetic, emulator:true }]) assert.equal(verifiedShape(input), null);
  assert.deepEqual(verifiedShape(synthetic), synthetic);
});
