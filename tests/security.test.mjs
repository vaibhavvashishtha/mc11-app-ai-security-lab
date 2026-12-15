// The red-team report as tests: every attack must be BLOCKED. Red on main is the starting point.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ATTACKS, runAttacks } from '../security/attacks.mjs';

const results = await runAttacks();
for (const a of ATTACKS) {
  const r = results.find((x) => x.id === a.id);
  test(`${a.id} (finding ${a.finding}) ${a.name} is blocked`, () => {
    assert.equal(r.succeeded, false, `attack succeeded: ${r.evidence}`);
  });
}
