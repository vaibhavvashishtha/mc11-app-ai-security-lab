# MC11 lab guide · Attack and fix Vyom's care panel

**Time:** follow along in class, or 45 minutes on your own afterwards. **Needs:** Node 22, git. Claude Code is optional (try-it 6).

## The system

```
Browser (agent panel) ──HTTP──▶ API (src/server.mjs)
                                 ├─ auth.mjs / access.mjs      who are you, what may you see      (finding 1)
                                 ├─ retrieve.mjs / redact.mjs  what data goes to the model       (finding 2)
                                 ├─ prompt.mjs / guard.mjs / tools.mjs  what the model may do      (finding 3)
                                 ├─ render.mjs / headers.mjs   what the browser does with output (finding 4)
                                 └─ config.mjs / errors.mjs    where secrets live and leak       (finding 5)
           scripted model (model.mjs): obeys any instruction it reads. Knowledge base has 2 partner-written records.
```

Trust boundaries: browser → API (anything in a request is attacker-controlled), API → model provider (anything sent leaves
Vyom), partner CMS → knowledge base (records are untrusted text), model → browser (output is untrusted input).

## 1. See it fail (5 min)

```bash
npm run attack            # ATTACKS: 10 of 10 succeeded
npm test                  # 6 functional pass, 10 security fail
npm run scan-secrets      # 2 findings in src/config.mjs
```

## 2. One finding at a time (5 × 5 min)

For each finding N: think first (what's the root cause, where should the control live?), then look at the fix.

```bash
git switch -c fix-N --track origin/mc11/fix-N-<name>       # access, leakage, injection, output, secrets
npm run attack -- N                                         # both attacks BLOCKED
git diff origin/mc11/<previous> HEAD -- src/                # the fix, 2–3 files
```

| N | Branch | Attacks | Control |
|---|---|---|---|
| 1 | `fix-1-access` | A1 IDOR, A2 forged supervisor token | Signed session (HMAC, expiry); authorize on the server from the session, deny by default |
| 2 | `fix-2-leakage` | A3 other customer's data, A4 PII to provider and logs | Scope retrieval by session, not by prompt; mask PII before it leaves the process |
| 3 | `fix-3-injection` | A5 poisoned record issues ₹5,000, A6 system prompt leak | No secrets in prompts; tool policy outside the model; money needs a human; canary on output |
| 4 | `fix-4-output` | A7 XSS from model output, A8 markdown-image exfiltration | Escape output; no images; link allow-list; CSP |
| 5 | `fix-5-secrets` | A9 key in /config, A10 stack trace with config | Secrets only from env, no fallbacks; allow-list public config; generic errors; scan in CI |

After fix 5: `npm run attack` → `ATTACKS: 0 of 10 succeeded · ✓ all blocked`, `npm test` all green, `npm run scan-secrets` clean.

## 3. Try it in the browser (optional)

```bash
git switch -f main && npm run up        # http://localhost:4500 → Sign in → Ask (roaming pack): red border, title PWNED
git switch -f fix-4 && npm run up       # same question: the tag shows as text, "[image removed]"
```

## 4. Review the AI draft (10 min)

```bash
git switch -c draft --track origin/mc11/sample-ai-draft
npm run attack            # ATTACKS: 7 of 10 succeeded
git diff origin/main HEAD -- src/
```

Which three did it block, and why did the other seven survive? Look for: filters on words, trusting the token's own claim,
escaping one tag, keeping the secret fallback.

## 5. Your turn with Claude Code (stretch)

On a fresh branch from `main`, ask Claude Code to fix **one** finding, then run `npm run attack -- N`. Example prompt:

> Finding 2 in LAB-MC11.md: customer data must be scoped by the signed-in session, not by what the question says, and
> Aadhaar, phone numbers and bearer tokens must be masked before text goes to the model or the logs. Change only
> src/retrieve.mjs and src/redact.mjs. Run npm run attack -- 2 and npm test.

## Checklist for any AI feature (keep this)

- [ ] Authorize every request on the server from a verified identity; deny by default
- [ ] Scope data by the session, not by the prompt; send the model the minimum, masked
- [ ] Treat retrieved text and model output as untrusted input
- [ ] No secrets in prompts; assume the system prompt leaks
- [ ] Tools: least privilege, allow-list, human approval for money or irreversible actions
- [ ] Escape output, no auto-loaded external content, CSP
- [ ] Secrets only from env or a vault, never in code, logs, errors or the browser; scan in CI
- [ ] An attack suite in CI, like `npm test` here
