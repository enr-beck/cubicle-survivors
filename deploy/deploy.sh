#!/usr/bin/env bash
# Publishes a build of the game. The leaderboard has its own, server/deploy/deploy.sh. Runs on the server as the deploy user, called by .github/workflows/ci.yml:
#
#   ssh deploy-cubicle@host bash -s -- <version> <archive> < deploy/deploy.sh
#
# The link to the current version switches at once, so nobody sees half a release. The three newest stay. To go back:
#   ln -sfn <folder in /var/www/cubicle-survivors/releases> /var/www/cubicle-survivors/current
set -euo pipefail

VERSION=${1:?usage: deploy.sh <version> <archive>}
ARCHIVE=${2:?missing archive}
WEB_DIR=${TEST_WEB_DIR:-/var/www/cubicle-survivors} # TEST_WEB_DIR: only for tests/deploy.ts
CURRENT=$WEB_DIR/current
KEEP=3

fail() { echo "::error::$*" >&2; exit 1; }
[[ "$VERSION" =~ ^[0-9a-f]{40}$ ]] || fail "invalid version $VERSION"
[ -f "$ARCHIVE" ] || fail "archive $ARCHIVE not found"

exec 9> "$WEB_DIR/.deploy.lock"
flock -w 120 9 || fail "another deployment is running"

RELEASE=$(mktemp -d "$WEB_DIR/releases/$(date -u +%Y%m%dT%H%M%S%N)-XXXX")
trap 'rm -rf "$RELEASE"' ERR EXIT
tar -xzf "$ARCHIVE" -C "$RELEASE"
rm -f "$ARCHIVE"
[ "$(cat "$RELEASE/version.txt" 2> /dev/null)" = "$VERSION" ] || fail "the archive is not $VERSION"
for file in index.html service-worker.js licenses/fonts.txt; do
  [ -s "$RELEASE/$file" ] || fail "$file is missing in the archive"
done
# Caddy runs as its own user and only needs to read
chmod -R u=rwX,go=rX "$RELEASE"

ln -sfn "$RELEASE" "$CURRENT.new"
mv -T "$CURRENT.new" "$CURRENT"
trap - ERR EXIT

find "$WEB_DIR/releases" -mindepth 1 -maxdepth 1 -type d | sort -r | tail -n +$((KEEP + 1)) | while read -r old; do
  [ "$(readlink -f "$old")" = "$(readlink -f "$CURRENT")" ] || rm -rf "$old"
done
echo "$VERSION is published"
