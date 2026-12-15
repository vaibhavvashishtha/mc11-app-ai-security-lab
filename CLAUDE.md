# MC11 lab · Vyom care panel security

Node 22, plain JavaScript ES modules, no npm dependencies (node:http, node:crypto, node:test).

## Rules for Claude Code
- One finding per change. At most 3 files in `src/`, at most 300 changed lines.
- Never edit `tests/`, `security/`, `src/model.mjs` or `src/data.mjs`: they are the attacker, the reviewer and the data.
- The model is scripted and gullible on purpose. Fix the code around it, never the model.
- Prefer structural controls (authorization on the server, scoping by session, escaping, allow-lists, human approval) over filters that look for bad words.
- No secrets in code, prompts, logs, errors or anything sent to the browser. Never read `.env`.
- Check with `npm run attack -- <finding>` and `npm test`. Don't push: the instructor pushes.
