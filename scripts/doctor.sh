#!/usr/bin/env bash
# npm run doctor: is this machine ready for MC11? Shows only whether keys are set, never their values.
cd "$(dirname "$0")/.." || exit 1
fixes=()
ok()   { printf '  ✓ %s\n' "$1"; }
bad()  { printf '  ✗ %s\n' "$1"; fixes+=("$2"); }
info() { printf '  · %s\n' "$1"; }
echo "Doctor: mc11-app-ai-security-lab"
echo
echo "Toolchain"
if command -v node >/dev/null 2>&1 && [ "$(node -p 'process.versions.node.split(".")[0]')" -ge 22 ]; then ok "node $(node -v)"; else bad "node 22 or later not found" "Install Node 22 LTS"; fi
if command -v git >/dev/null 2>&1; then ok "$(git --version)"; else bad "git not found" "sudo apt install -y git"; fi
if [ -n "$(git config user.email 2>/dev/null)" ]; then ok "git email set"; else bad "git email not set" "git config --global user.name \"Your Name\" && git config --global user.email \"you@example.com\""; fi
ok "no npm packages to install: Node's own http, crypto and test runner only"
if git rev-parse --git-dir >/dev/null 2>&1; then ok "inside the lab clone"; else bad "not a git clone" "git clone the lab repo and cd into it"; fi
port="${PORT:-4500}"
if (exec 3<>/dev/tcp/127.0.0.1/$port) 2>/dev/null; then info "port $port in use (stop the other npm run up, or PORT=4501 npm run up)"; else ok "port $port free"; fi
echo
echo "AI (only whether it's set, never the value)"
if [[ "${ANTHROPIC_BASE_URL:-}" == *openrouter.ai* ]]; then ok "Claude Code is on OpenRouter"; else info "ANTHROPIC_BASE_URL is not OpenRouter in this shell (fine if claude → /status shows OpenRouter)"; fi
info "The panel's model is scripted: no key is needed to run any attack or fix"
if command -v claude >/dev/null 2>&1; then ok "claude $(claude --version 2>/dev/null | head -n 1) (run claude, then /status)"; else info "claude not found: only needed for the 'ask Claude to fix it' try-it"; fi
echo
if [ "${#fixes[@]}" -eq 0 ]; then echo "ALL GOOD"; else
  echo "Fix these, then run npm run doctor again:"; i=1; for f in "${fixes[@]}"; do echo "  $i. $f"; i=$((i + 1)); done; exit 1; fi
