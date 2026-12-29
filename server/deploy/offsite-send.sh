#!/usr/bin/env bash
# Hands encrypted backups of the leaderboard to Enrico's PC, see "Copies outside the server" in server/README.md.
# Installed as /usr/local/bin/cubicle-survivors-offsite by setup-offsite.sh, works like its model in quadrant-reign:
#
#   1. As the only command of the SSH user cubicle-offsite it takes the request from SSH_ORIGINAL_COMMAND and calls
#      itself again as the user of the service, the only one who can read the backups.
#   2. As that user it answers the request:
#        list          one backup per line, the newest last
#        get <backup>  this backup, encrypted with age for the public keys in offsite-recipients.txt
#
# Only the names of the backups leave the server unencrypted. The private key is never on the server.
set -euo pipefail

APP=cubicle-survivors
# Only for tests/server.ts
ROOT=${OFFSITE_TEST_ROOT:-}
RECIPIENTS=$ROOT/etc/$APP/offsite-recipients.txt
BACKUPS=$ROOT/var/lib/$APP/backups
# Same names as in backup.js
NAME='^leaderboard-[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}-[0-9]{2}-[0-9]{2}Z\.db$'

refuse() { echo "$APP-offsite: $*" >&2; exit 2; }

if [ -n "${SSH_CONNECTION:-}" ] || [ -n "${SSH_ORIGINAL_COMMAND:-}" ]; then
  # Only words of harmless characters, the request itself is checked below after the change of user
  [[ "${SSH_ORIGINAL_COMMAND:-}" =~ ^[a-zA-Z0-9\ .-]{1,100}$ ]] || refuse "request refused"
  read -ra request <<< "$SSH_ORIGINAL_COMMAND"
  exec env -u SSH_CONNECTION -u SSH_ORIGINAL_COMMAND sudo -n -u cubicle "/usr/local/bin/$APP-offsite" "${request[@]}"
fi

case "$#:${1:-}" in
  1:list)
    for file in "$BACKUPS"/*; do
      name=$(basename "$file")
      if [[ "$name" =~ $NAME ]]; then echo "$name"; fi
    done
    ;;
  2:get)
    [[ "$2" =~ $NAME ]] && [ -f "$BACKUPS/$2" ] || refuse "no such backup"
    [ -s "$RECIPIENTS" ] || refuse "$RECIPIENTS is missing or empty"
    age --encrypt --recipients-file "$RECIPIENTS" "$BACKUPS/$2"
    ;;
  *) refuse "usage: list | get <backup>" ;;
esac
