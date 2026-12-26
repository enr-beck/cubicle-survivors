#!/usr/bin/env bash
# Installs a release of the leaderboard and switches to it. Runs on the server as the deploy user, called by
# .github/workflows/deploy-leaderboard.yml:
#
#   ssh deploy-cubicle@host bash -s -- <version> <archive> < server/deploy/deploy.sh
#
# If the new version does not report healthy, the previous one comes back. The three newest releases stay.
set -euo pipefail

VERSION=${1:?usage: deploy.sh <version> <archive>}
ARCHIVE=${2:?missing archive}
APP=cubicle-survivors
# DEPLOY_TEST_*: only for the dry run in tests/server.js
APP_DIR=${DEPLOY_TEST_ROOT:-}/opt/$APP
CURRENT=$APP_DIR/current
PORT=${DEPLOY_TEST_PORT:-8795}
WAIT_SECONDS=${DEPLOY_TEST_WAIT:-30}
KEEP=3

fail() { echo "::error::$*" >&2; exit 1; }
[[ "$VERSION" =~ ^[0-9a-z]{7,40}$ ]] || fail "invalid version $VERSION"
[ -f "$ARCHIVE" ] || fail "archive $ARCHIVE not found"

exec 9> "$APP_DIR/.deploy.lock"
flock -w 300 9 || fail "another deployment is running"

RELEASE=$(mktemp -d "$APP_DIR/releases/$(date -u +%Y%m%dT%H%M%S)-$VERSION-XXXX")
chmod 755 "$RELEASE"
tar -xzf "$ARCHIVE" -C "$RELEASE"
rm -f "$ARCHIVE"
[ "$(cat "$RELEASE/VERSION" 2>/dev/null)" = "$VERSION" ] || { rm -rf "$RELEASE"; fail "the archive is not $VERSION"; }
# Fails early if the service cannot even be loaded, before anything is switched
(cd "$RELEASE" && node --input-type=module -e "await import('./server/app.js')") || { rm -rf "$RELEASE"; fail "the service cannot be loaded"; }

switch_to() { ln -sfn "$1" "$CURRENT.new"; mv -T "$CURRENT.new" "$CURRENT"; }
restart() { sudo -n systemctl restart "$APP"; }
healthy() { # healthy <version>
  local deadline=$((SECONDS + WAIT_SECONDS))
  while [ $SECONDS -lt $deadline ]; do
    [[ "$(curl -fsS --max-time 5 "http://127.0.0.1:$PORT/health" 2>/dev/null)" == *"\"version\":\"$1\""* ]] && return 0
    sleep 1
  done
  return 1
}

PREVIOUS=$(readlink "$CURRENT" 2>/dev/null || true)
echo "Switch to $VERSION"
switch_to "$RELEASE"
if ! restart || ! healthy "$VERSION"; then
  journalctl -u "$APP" -n 40 --no-pager >&2 || true
  if [ -n "$PREVIOUS" ] && [ -d "$PREVIOUS" ]; then
    old=$(cat "$PREVIOUS/VERSION")
    echo "Back to $old" >&2
    switch_to "$PREVIOUS"
    restart && healthy "$old" || echo "::error::$old does not answer either, check systemctl status $APP" >&2
  else
    rm -f "$CURRENT"
  fi
  rm -rf "$RELEASE"
  fail "deployment of $VERSION failed"
fi

ls -1d "$APP_DIR"/releases/*/ | sort -r | tail -n +$((KEEP + 1)) | while read -r old; do
  [ "$(readlink -f "$old")" = "$(readlink -f "$CURRENT")" ] || rm -rf "$old"
done
echo "$VERSION is running"
