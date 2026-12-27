#!/usr/bin/env bash
# Allows Enrico's PC to fetch encrypted backups of the leaderboard, see server/README.md. Once as root, after setup.sh.
# Safe to run again, for example to replace the keys. Needs offsite-send.sh next to it.
#
#   bash setup-offsite.sh <ssh-public-key-file> [<age-public-key-file>]
#
# Without the second file it takes the public age key that quadrant-reign already uses on this server.
# The SSH user cubicle-offsite can run one command only and gets no shell.
set -euo pipefail

SSH_KEY_FILE=${1:?usage: setup-offsite.sh <ssh-public-key-file> [<age-public-key-file>]}
AGE_KEY_FILE=${2:-/etc/quadrant-reign/offsite-recipients.txt}
APP=cubicle-survivors
SERVICE_USER=cubicle
PULL_USER=cubicle-offsite
CONF_DIR=/etc/$APP
COMMAND=/usr/local/bin/$APP-offsite
HERE=$(cd "$(dirname "$0")" && pwd)

fail() { echo "$*" >&2; exit 1; }

[ "$(id -u)" -eq 0 ] || fail "run as root"
[ -f "$CONF_DIR/env" ] || fail "$CONF_DIR/env is missing, run setup.sh first"
[ -f "$AGE_KEY_FILE" ] || fail "$AGE_KEY_FILE is missing, name the file with the public age key"
if grep -q 'AGE-SECRET-KEY' "$AGE_KEY_FILE" || grep -q 'PRIVATE KEY' "$SSH_KEY_FILE"; then
  fail "this is a private key, only the public ones belong on the server"
fi
grep -Eq '^age1[a-z0-9]+$' "$AGE_KEY_FILE" || fail "$AGE_KEY_FILE contains no public age key (age1…)"
[ "$(grep -c . "$SSH_KEY_FILE")" -eq 1 ] && ssh-keygen -lf "$SSH_KEY_FILE" > /dev/null || fail "$SSH_KEY_FILE is not a single public key"

command -v age > /dev/null || { apt-get update -q; apt-get install -y -q age; }

install -o root -g root -m 755 "$HERE/offsite-send.sh" "$COMMAND"
grep -E '^age1[a-z0-9]+$' "$AGE_KEY_FILE" > "$CONF_DIR/offsite-recipients.txt"
chown root:"$SERVICE_USER" "$CONF_DIR/offsite-recipients.txt"
chmod 640 "$CONF_DIR/offsite-recipients.txt"

id "$PULL_USER" > /dev/null 2>&1 || useradd --system --user-group --create-home --home-dir "/var/lib/$PULL_USER" --shell /bin/bash "$PULL_USER"
PULL_HOME=$(getent passwd "$PULL_USER" | cut -d: -f6)
# The list of keys belongs to root, so the user cannot loosen its own restrictions
install -d -o root -g "$PULL_USER" -m 750 "$PULL_HOME/.ssh"
printf 'restrict,command="%s" %s\n' "$COMMAND" "$(cat "$SSH_KEY_FILE")" > "$PULL_HOME/.ssh/authorized_keys"
chown root:"$PULL_USER" "$PULL_HOME/.ssh/authorized_keys"
chmod 640 "$PULL_HOME/.ssh/authorized_keys"

# Checked before it is installed, a broken file would block sudo for everyone
SUDOERS=$(mktemp)
echo "$PULL_USER ALL=($SERVICE_USER) NOPASSWD: $COMMAND" > "$SUDOERS"
visudo -cf "$SUDOERS"
install -o root -g root -m 440 "$SUDOERS" "/etc/sudoers.d/$APP-offsite"
rm -f "$SUDOERS"

echo "Done. Test from the PC: ssh -i <key> $PULL_USER@<server> list"
