#!/usr/bin/env bash
# Checks the running leaderboard from outside, for .github/workflows/monitor-leaderboard.yml:
#
#   bash server/deploy/monitor.sh https://cubicle-survivors.5-222-85-223.sslip.io
#
# Exit code 0 if everything is fine, otherwise 1 with the reason. On GitHub, the result is also shown on the page of the run.
set -euo pipefail

URL=${1:?usage: monitor.sh <address of the leaderboard>}/health
# The service makes a backup every 24 hours and looks once an hour whether it is time
MAX_BACKUP_HOURS=30
# Seconds between attempts, a short interruption is no alarm
WAIT=${MONITOR_WAIT:-20}

version=–
backup=–
report() { # report <status>
  [ -n "${GITHUB_STEP_SUMMARY:-}" ] || return 0
  printf '| Leaderboard | Version | Last backup |\n|---|---|---|\n| %s | %s | %s |\n' "$1" "$version" "$backup" >> "$GITHUB_STEP_SUMMARY"
}
fail() { echo "::error::$*"; report "❌ $*"; exit 1; }

BODY=$(mktemp)
trap 'rm -f "$BODY"' EXIT
for attempt in 1 2 3; do
  code=$(curl -s -m 15 -o "$BODY" -w '%{http_code}' "$URL") || code=000
  [ "$code" != 200 ] || break
  echo "Attempt $attempt: HTTP $code"
  [ "$attempt" = 3 ] || sleep "$WAIT"
done
[ "$code" = 200 ] || fail "The leaderboard is not healthy: HTTP $code (000 = unreachable, 502 = service down, 503 = database does not answer)"

ok=$(jq -r '.lastBackup.ok' "$BODY") && at=$(jq -r '.lastBackup.at // 0' "$BODY") || fail "The answer of $URL is not readable"
# Only what a version can consist of, a commit becomes a link
name=$(jq -r .version "$BODY" | tr -cd 'A-Za-z0-9._-')
version=$name
if [[ "$name" =~ ^[0-9a-f]{40}$ ]] && [ -n "${GITHUB_REPOSITORY:-}" ]; then
  version="[${name::7}](${GITHUB_SERVER_URL:-https://github.com}/$GITHUB_REPOSITORY/commit/$name)"
fi
hours=$((($(date +%s) - at / 1000) / 3600))
if [ "$at" = 0 ]; then backup=none; else backup="$hours hours ago"; fi
[ "$ok" = true ] || fail "The last backup of the leaderboard failed or is missing"
[ "$hours" -lt "$MAX_BACKUP_HOURS" ] || fail "The last backup of the leaderboard is $hours hours old"
echo "Healthy, version $name, last backup $hours hours ago"
report "✅ healthy"
