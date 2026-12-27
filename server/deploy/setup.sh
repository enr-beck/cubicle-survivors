#!/usr/bin/env bash
# One-time setup of the leaderboard on the server of Quadrant Reign. Safe to run again. See server/README.md.
#
#   sudo bash setup.sh <site> <allowed-origin> <deploy-public-key-file>
#   sudo bash setup.sh cubicle-survivors.5-222-85-223.sslip.io https://enr-beck.github.io deploy_key.pub
#
# Expects Node.js and Caddy, both come from deploy/setup-server.sh of quadrant-reign. Creates two users:
#   cubicle         runs the service and owns the data in /var/lib/cubicle-survivors
#   deploy-cubicle  SSH user for GitHub Actions, owns /opt/cubicle-survivors and may only restart this service
# Of Quadrant Reign, only one line in the Caddyfile is touched, the import of /etc/caddy/sites. A copy is kept.
# The settings in /etc/cubicle-survivors/env are created once and never overwritten.
# PRINT=unit or PRINT=site only prints the service or the Caddy site and changes nothing.
set -euo pipefail

SITE=${1:?usage: setup.sh <site> <allowed-origin> <deploy-public-key-file>}
ORIGIN=${2:?missing allowed origin, e.g. https://user.github.io}
KEY_FILE=${3:?missing deploy public key file}

APP=cubicle-survivors
APP_DIR=/opt/$APP
DATA_DIR=/var/lib/$APP
CONF_DIR=/etc/$APP
SERVICE_USER=cubicle
DEPLOY_USER=deploy-cubicle
PORT=8795
CADDYFILE=/etc/caddy/Caddyfile
SITES_DIR=/etc/caddy/sites

step() { echo; echo "==> $*"; }
fail() { echo "$*" >&2; exit 1; }

# MemoryMax: the server has only 1 GB, the game worlds come first
unit() {
  cat <<EOF
[Unit]
Description=Cubicle Survivors leaderboard
After=network-online.target
Wants=network-online.target
ConditionPathExists=$APP_DIR/current

[Service]
User=$SERVICE_USER
Group=$SERVICE_USER
EnvironmentFile=$CONF_DIR/env
WorkingDirectory=$APP_DIR/current
ExecStart=/usr/local/bin/node --max-old-space-size=64 server/main.js
Restart=on-failure
RestartSec=5
TimeoutStopSec=15
MemoryMax=150M
CPUWeight=20
NoNewPrivileges=yes
ProtectSystem=strict
ReadWritePaths=$DATA_DIR
ProtectHome=yes
PrivateTmp=yes
PrivateDevices=yes
ProtectKernelTunables=yes
ProtectKernelModules=yes
ProtectControlGroups=yes
RestrictAddressFamilies=AF_INET AF_INET6 AF_UNIX
RestrictNamespaces=yes
LockPersonality=yes

[Install]
WantedBy=multi-user.target
EOF
}

# No access log: the privacy notice promises that IP addresses are not stored
site() {
  cat <<EOF
$SITE {
	header {
		Strict-Transport-Security "max-age=31536000"
		Content-Security-Policy "default-src 'none'; frame-ancestors 'none'"
		X-Content-Type-Options "nosniff"
		Referrer-Policy "no-referrer"
		-Server
	}
	@leaderboard path /health /v1/*
	handle @leaderboard {
		reverse_proxy 127.0.0.1:$PORT
	}
	handle {
		respond 404
	}
}
EOF
}

case "${PRINT:-}" in
  unit) unit; exit 0 ;;
  site) site; exit 0 ;;
esac

[ "$(id -u)" -eq 0 ] || fail "run as root"
[ -s "$KEY_FILE" ] || fail "deploy key file $KEY_FILE is empty or missing"
[ "$(wc -l < "$KEY_FILE")" -le 1 ] && ssh-keygen -lf "$KEY_FILE" > /dev/null || fail "$KEY_FILE is not a single public key"
[ -x /usr/local/bin/node ] && [ -f "$CADDYFILE" ] || fail "Node.js or Caddy is missing, run setup-server.sh of quadrant-reign first"
/usr/local/bin/node -e 'const [a, b] = process.versions.node.split(".").map(Number); process.exit(a > 22 || (a === 22 && b >= 13) ? 0 : 1)' \
  || fail "Node.js 22.13 or later is needed"

step "Users and folders"
id "$SERVICE_USER" > /dev/null 2>&1 || useradd --system --user-group --home-dir "$DATA_DIR" --shell /usr/sbin/nologin "$SERVICE_USER"
id "$DEPLOY_USER" > /dev/null 2>&1 || useradd --create-home --user-group --shell /bin/bash "$DEPLOY_USER"
usermod -aG systemd-journal "$DEPLOY_USER" # reads the log when a deployment fails
install -d -o "$DEPLOY_USER" -g "$DEPLOY_USER" -m 755 "$APP_DIR" "$APP_DIR/releases"
install -d -o "$SERVICE_USER" -g "$SERVICE_USER" -m 750 "$DATA_DIR" "$DATA_DIR/backups"
install -d -o root -g root -m 755 "$CONF_DIR"
DEPLOY_HOME=$(getent passwd "$DEPLOY_USER" | cut -d: -f6)
install -d -o "$DEPLOY_USER" -g "$DEPLOY_USER" -m 700 "$DEPLOY_HOME/.ssh" "$DEPLOY_HOME/incoming"
# restrict: commands and scp only, no forwarding and no terminal
sed 's/^/restrict /' "$KEY_FILE" > "$DEPLOY_HOME/.ssh/authorized_keys"
chown "$DEPLOY_USER:$DEPLOY_USER" "$DEPLOY_HOME/.ssh/authorized_keys"
chmod 600 "$DEPLOY_HOME/.ssh/authorized_keys"

step "Settings $CONF_DIR/env"
if [ ! -f "$CONF_DIR/env" ]; then
  cat > "$CONF_DIR/env" <<EOF
# Leaderboard of Cubicle Survivors, all variables: server/config.js. Restart $APP after a change.
HOST=127.0.0.1
PORT=$PORT
TRUST_PROXY=true
ALLOWED_ORIGINS=$ORIGIN
DATABASE_FILE=$DATA_DIR/leaderboard.db
BACKUP_DIR=$DATA_DIR/backups
IMPRINT_FILE=$CONF_DIR/imprint.json
EOF
fi
chown root:"$SERVICE_USER" "$CONF_DIR/env"
chmod 640 "$CONF_DIR/env"

# Name and address of the operator stay out of the repository, Quadrant Reign already has them on this server
if [ ! -f "$CONF_DIR/imprint.json" ] && [ -f /etc/quadrant-reign/public/imprint.json ]; then
  install -o root -g root -m 644 /etc/quadrant-reign/public/imprint.json "$CONF_DIR/imprint.json"
fi
[ -f "$CONF_DIR/imprint.json" ] || echo "NOTE: $CONF_DIR/imprint.json is missing, the game shows no imprint without it"

step "Service and administration command"
unit > "/etc/systemd/system/$APP.service"
systemctl daemon-reload
systemctl enable "$APP.service"
cat > "/usr/local/bin/$APP-admin" <<EOF
#!/bin/sh
# Administration of the leaderboard, as root: $APP-admin find <name> | block <id> | remove <id> | …
[ "\$(id -un)" = $SERVICE_USER ] || exec sudo -u $SERVICE_USER "\$0" "\$@"
set -ae
. $CONF_DIR/env
cd $APP_DIR/current
exec /usr/local/bin/node --disable-warning=ExperimentalWarning server/admin.js "\$@"
EOF
chmod 755 "/usr/local/bin/$APP-admin"

step "Rights of $DEPLOY_USER"
# Checked before it is installed, a broken file would block sudo for everyone
SUDOERS=$(mktemp)
echo "$DEPLOY_USER ALL=(root) NOPASSWD: $(command -v systemctl) restart $APP" > "$SUDOERS"
visudo -cf "$SUDOERS"
install -o root -g root -m 440 "$SUDOERS" "/etc/sudoers.d/$APP"
rm -f "$SUDOERS"

step "Caddy site $SITE"
BACKUP=$CADDYFILE.before-$APP
install -d -o root -g root -m 755 "$SITES_DIR"
SITE_FILE=$SITES_DIR/$APP.caddy
OLD_SITE=$(mktemp)
[ ! -f "$SITE_FILE" ] || cp "$SITE_FILE" "$OLD_SITE"
cp -p "$CADDYFILE" "$BACKUP"
site > "$SITE_FILE"
grep -qF "import $SITES_DIR/*.caddy" "$CADDYFILE" || printf '\nimport %s/*.caddy\n' "$SITES_DIR" >> "$CADDYFILE"
# The game worlds run behind the same Caddy: anything that does not check out is taken back
if ! caddy validate --config "$CADDYFILE" --adapter caddyfile || ! systemctl reload caddy; then
  cp -p "$BACKUP" "$CADDYFILE"
  if [ -s "$OLD_SITE" ]; then cp "$OLD_SITE" "$SITE_FILE"; else rm -f "$SITE_FILE"; fi
  systemctl reload caddy || true
  fail "Caddy does not accept the site, the previous configuration is active again"
fi
rm -f "$OLD_SITE"

if [ -e "$APP_DIR/current" ]; then systemctl restart "$APP"; fi
echo
echo "Done. The service starts with the first deployment (deploy-leaderboard.yml)."
echo "Settings: $CONF_DIR/env  ·  Log: journalctl -u $APP  ·  Administration: $APP-admin"
