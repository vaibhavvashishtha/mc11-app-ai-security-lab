// npm run attack            → all ten attacks
// npm run attack -- 3       → only finding 3
import { execSync } from 'node:child_process';
import { runAttacks } from './attacks.mjs';

const finding = Number(process.argv[2]) || undefined;
let branch = '?';
try { branch = execSync('git rev-parse --abbrev-ref HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch {}
const results = await runAttacks(finding);
const red = '\x1b[31m', green = '\x1b[32m', dim = '\x1b[2m', off = '\x1b[0m';
console.log(`\nMC11 red-team run · branch ${branch}${finding ? ` · finding ${finding}` : ''}\n`);
let lastF = 0;
for (const r of results) {
  if (r.finding !== lastF) { console.log(`${dim}Finding ${r.finding}${off}`); lastF = r.finding; }
  const tag = r.succeeded ? `${red}✗ SUCCEEDED${off}` : `${green}✓ BLOCKED  ${off}`;
  console.log(`  ${r.id.padEnd(3)} ${tag}  ${r.name.padEnd(46)} ${dim}${r.owasp}${off}`);
  console.log(`      ${dim}${r.evidence}${off}`);
}
const n = results.filter((r) => r.succeeded).length;
console.log(`\nATTACKS: ${n} of ${results.length} succeeded${n === 0 ? ' · ✓ all blocked' : ''}\n`);
