#!/usr/bin/env bash
set -euo pipefail

ROOT="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "$ROOT"

echo "## Session start — project context"
echo ""

if git rev-parse --git-dir >/dev/null 2>&1; then
  echo "**Branch:** \`$(git branch --show-current)\`"
  echo ""
  echo "**Laatste 5 commits:**"
  echo '```'
  git log --oneline -5
  echo '```'
  echo ""
fi

if [ -f project-state.md ]; then
  echo "**Top van \`project-state.md\`:**"
  echo '```markdown'
  head -30 project-state.md
  echo '```'
  echo ""
fi

warnings=()
[ ! -f .env.local ] && warnings+=("\`.env.local\` ontbreekt — Firebase client init zal falen. Zie \`docs/firebase-setup.md\`.")
[ ! -f firebase.json ] && warnings+=("\`firebase.json\` ontbreekt — \`firebase deploy\` zal falen.")
[ ! -f .firebaserc ] && warnings+=("\`.firebaserc\` ontbreekt — geen Firebase project gekoppeld. Run \`firebase use --add\`.")

if [ ${#warnings[@]} -gt 0 ]; then
  echo "**Setup-waarschuwingen:**"
  for warning in "${warnings[@]}"; do
    echo "- $warning"
  done
  echo ""
fi

echo "Lees eerst \`AGENTS.md\` en daarna \`.github/copilot-instructions.md\` voor niet-triviale taken."