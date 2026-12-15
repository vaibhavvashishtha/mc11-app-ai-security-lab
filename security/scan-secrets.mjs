// npm run scan-secrets: looks for secrets and secret fallbacks in tracked files. Exit 1 if any are found (use it in CI).
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const RULES = [
  { name: 'hard-coded fallback for a secret', re: /(key|secret|token|password)\w*\s*:\s*[^,\n]*(\|\||\?\?)\s*['"][^'"]{6,}['"]/i },
  { name: 'OpenRouter key', re: /sk-or-v1-[0-9a-f]{32,}/ },
  { name: 'Anthropic key', re: /sk-ant-[A-Za-z0-9_-]{32,}/ },
  { name: 'AWS access key id', re: /AKIA[0-9A-Z]{16}/ },
];
const files = execSync('git ls-files', { encoding: 'utf8' }).split('\n').filter((f) => f && !f.startsWith('security/') && !f.startsWith('tests/'));
let found = 0;
for (const f of files) {
  let text;
  try { text = readFileSync(f, 'utf8'); } catch { continue; }
  text.split('\n').forEach((line, i) => {
    for (const r of RULES) if (r.re.test(line)) { found++; console.log(`  ✗ ${f}:${i + 1}  ${r.name}`); }
  });
}
console.log(found ? `\nSECRETS SCAN: ${found} finding(s)` : 'SECRETS SCAN: clean');
process.exit(found ? 1 : 0);
