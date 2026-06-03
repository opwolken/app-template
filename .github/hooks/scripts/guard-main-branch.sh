#!/usr/bin/env bash
set -euo pipefail

payload="$(cat)"

if command -v jq >/dev/null 2>&1; then
  cmd="$(echo "$payload" | jq -r '.tool_input.command // empty')"
else
  cmd="$(echo "$payload" | sed -n 's/.*"command":[[:space:]]*"\([^"]*\)".*/\1/p')"
fi

[ -z "$cmd" ] && exit 0

current_branch="$(git branch --show-current 2>/dev/null || echo '')"

if echo "$cmd" | grep -qE 'git push.*(--force|--force-with-lease|-f)\b'; then
  if [ "$current_branch" = "main" ] || [ "$current_branch" = "master" ]; then
    echo "BLOCKED: force-push op '$current_branch' is uitgeschakeld door .github/hooks/scripts/guard-main-branch.sh." >&2
    echo "Werk op een feature-branch en open een PR." >&2
    exit 1
  fi
fi

if echo "$cmd" | grep -qE 'git push (origin )?(main|master)\b'; then
  echo "BLOCKED: direct pushen naar main/master is uitgeschakeld." >&2
  echo "Werk op een feature-branch en open een PR." >&2
  exit 1
fi

if echo "$cmd" | grep -qE 'git reset --hard( |$)' && ! echo "$cmd" | grep -qE 'git reset --hard [a-zA-Z0-9_/.-]+'; then
  echo "BLOCKED: 'git reset --hard' zonder expliciete revisie kan werk verliezen." >&2
  exit 1
fi

exit 0