#!/usr/bin/env bash
# PreToolUse hook voor Bash — blokkeert destructieve git-acties op main/master.
#
# Leest het tool-call payload van stdin (JSON). Stuurt een non-zero exit met
# uitleg via stderr om de actie te blokkeren.
set -euo pipefail

# Lees JSON payload (Claude Code geeft alle PreToolUse hooks dezelfde shape).
payload="$(cat)"

# Probeer command eruit te halen — fall back als jq niet bestaat.
if command -v jq >/dev/null 2>&1; then
  cmd="$(echo "$payload" | jq -r '.tool_input.command // empty')"
else
  cmd="$(echo "$payload" | sed -n 's/.*"command":[[:space:]]*"\([^"]*\)".*/\1/p')"
fi

[ -z "$cmd" ] && exit 0

current_branch="$(git branch --show-current 2>/dev/null || echo '')"

# Block force-push op main/master
if echo "$cmd" | grep -qE 'git push.*(--force|--force-with-lease|-f)\b'; then
  if [ "$current_branch" = "main" ] || [ "$current_branch" = "master" ]; then
    echo "BLOCKED: force-push op '$current_branch' is uitgeschakeld door .claude/hooks/guard-main-branch.sh." >&2
    echo "Maak een feature/fix-branch en open een PR." >&2
    exit 1
  fi
fi

# Block git push direct op main/master
if echo "$cmd" | grep -qE 'git push (origin )?(main|master)\b'; then
  echo "BLOCKED: direct pushen naar main/master is uitgeschakeld." >&2
  echo "Werk op een feature-branch en open een PR." >&2
  exit 1
fi

# Block git reset --hard zonder argument (= reset op huidige branch HEAD)
if echo "$cmd" | grep -qE 'git reset --hard( |$)' && ! echo "$cmd" | grep -qE 'git reset --hard [a-zA-Z0-9_/.-]+'; then
  echo "BLOCKED: 'git reset --hard' zonder expliciete revisie kan werk verliezen." >&2
  exit 1
fi

exit 0
