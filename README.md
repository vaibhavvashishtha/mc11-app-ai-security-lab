# mc11-app-ai-security-lab

Masterclass 11 · Application & AI Security. Vyom Telecom's AI care panel (from Session 7, the A2A session and CS1) is about
to go national. The red team found ten ways to break it. You attack it, read the fix, and learn the five controls.

## Setup (Ubuntu lab VM or your laptop, Node 22)

```bash
git clone https://github.com/talentforge-source/mc11-app-ai-security-lab.git
cd mc11-app-ai-security-lab
git config user.name "Your Name" && git config user.email "you@example.com"
npm ci              # nothing to download: this lab has no dependencies
npm run pin-sonnet  # Claude Code on Sonnet (OpenRouter)
npm run doctor      # ALL GOOD
```

## Commands

| Command | What it does |
|---|---|
| `npm run attack` | Runs the ten attacks. Main: `ATTACKS: 10 of 10 succeeded` |
| `npm run attack -- 3` | Only finding 3 |
| `npm test` | 6 functional tests (always green) + 10 security tests (red until fixed) |
| `npm run scan-secrets` | Finds secrets and secret fallbacks in tracked files |
| `npm run up` | The panel at http://localhost:4500 |

## Branches

`main` = `mc11/demo-0-start` (vulnerable) → `origin/mc11/fix-1-access` → `fix-2-leakage` → `fix-3-injection` →
`fix-4-output` → `fix-5-secrets` = `mc11/solution`. Each fix branch adds one finding's fix on top of the one before.
`origin/mc11/sample-ai-draft` is what a quick "fix the security issues" prompt produced: read it critically.

```bash
git switch -c fix-3 --track origin/mc11/fix-3-injection
git diff origin/mc11/fix-2-leakage origin/mc11/fix-3-injection
```

See `LAB-MC11.md` for the guided steps.

The model is scripted: no keys, no network. It obeys instructions it finds anywhere, on purpose.
