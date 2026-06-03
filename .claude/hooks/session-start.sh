#!/usr/bin/env bash
# SessionStart hook — geeft Claude Code een bondige situatie-briefing bij
# elke nieuwe sessie. Output wordt automatisch in de eerste turn ingelezen.
#
# Bevat:
#   - huidige branch + recente commits
#   - top van project-state.md
#   - waarschuwing als .env.local mist (firebase werkt dan niet)
#   - waarschuwing als firebase.json niet bestaat
set -euo pipefail

ROOT="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "$ROOT"

echo "## Session start — project context"
echo ""

# Branch + recente commits
if git rev-parse --git-dir >/dev/null 2>&1; then
  echo "**Branch:** \`$(git branch --show-current)\`"
  echo ""
  echo "**Laatste 5 commits:**"
  echo '```'
  git log --oneline -5
  echo '```'
  echo ""
fi

# Project state — top 30 regels
if [ -f project-state.md ]; then
  echo "**Top van \`project-state.md\`:**"
  echo '```markdown'
  head -30 project-state.md
  echo '```'
  echo ""
fi

# Env warnings
warnings=()
[ ! -f .env.local ]      && warnings+=("\`.env.local\` ontbreekt — Firebase client init zal falen. Zie \`docs/firebase-setup.md\`.")
[ ! -f firebase.json ]   && warnings+=("\`firebase.json\` ontbreekt — \`firebase deploy\` zal falen.")
[ ! -f .firebaserc ]     && warnings+=("\`.firebaserc\` ontbreekt — geen Firebase project gekoppeld. Run \`firebase use --add\`.")

if [ ${#warnings[@]} -gt 0 ]; then
  echo "**Setup-waarschuwingen:**"
  for w in "${warnings[@]}"; do
    echo "- $w"
  done
  echo ""
fi

echo "Lees \`CLAUDE.md\` voor de leesvolgorde bij niet-triviale taken."
