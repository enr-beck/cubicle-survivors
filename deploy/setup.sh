#!/usr/bin/env bash
# One-time setup of the game on the server that already runs its leaderboard. Safe to run again. See README.md.
#
#   sudo bash setup.sh
#
# Expects the leaderboard from server/deploy/setup.sh. Its user deploy-cubicle also publishes the game and gets
# /var/www/cubicle-survivors. The new address offers the leaderboard too, the previous one stays for older versions.
# The other projects are not touched. PRINT=site only prints the Caddy site and changes nothing.
set -euo pipefail

DOMAIN=cubicle-survivors.softcapgames.com
APP=cubicle-survivors
OLD_LEADERBOARD=https://cubicle-survivors.5-222-85-223.sslip.io
PORT=8795
WEB_DIR=${TEST_WEB_DIR:-/var/www/$APP} # TEST_*: only for tests/deploy.ts
DEPLOY_USER=deploy-cubicle
ENV_FILE=/etc/$APP/env
CADDYFILE=/etc/caddy/Caddyfile
SITES_DIR=/etc/caddy/sites

step() { echo; echo "==> $*"; }
fail() { echo "$*" >&2; exit 1; }

# No access log: the privacy notice promises that IP addresses are not stored.
# The game sets styles in the page, so these are allowed, scripts are not.
site() {
  cat <<EOF
$DOMAIN {
	header {
		Strict-Transport-Security "max-age=31536000"
		Content-Security-Policy "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self' $OLD_LEADERBOARD; manifest-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
		X-Content-Type-Options "nosniff"
		Referrer-Policy "no-referrer"
		-Server
	}
	@leaderboard path /health /v1/*
	handle @leaderboard {
		reverse_proxy 127.0.0.1:${TEST_PORT:-$PORT}
	}
	handle {
		@hashed path /assets/*
		header @hashed Cache-Control "public, max-age=31536000, immutable"
		@other not path /assets/*
		header @other Cache-Control "no-cache"
		root * $WEB_DIR/current
		encode zstd gzip
		file_server
	}
}
EOF
}

if [ "${PRINT:-}" = site ]; then site; exit 0; fi

[ "$(id -u)" -eq 0 ] || fail "run as root"
{ id "$DEPLOY_USER" > /dev/null 2>&1 && [ -f "$ENV_FILE" ]; } || fail "the leaderboard is missing, run server/deploy/setup.sh first"
{ command -v caddy > /dev/null && [ -f "$CADDYFILE" ]; } || fail "Caddy is missing, run setup-server.sh of quadrant-reign first"
grep -q '^ALLOWED_ORIGINS=' "$ENV_FILE" || fail "ALLOWED_ORIGINS is missing in $ENV_FILE"

step "Folders"
install -d -o root -g root -m 755 /var/www
install -d -o "$DEPLOY_USER" -g "$DEPLOY_USER" -m 755 "$WEB_DIR" "$WEB_DIR/releases"

step "The leaderboard accepts https://$DOMAIN"
if grep -q "^ALLOWED_ORIGINS=.*https://$DOMAIN" "$ENV_FILE"; then
  echo "It already does."
else
  accepts() { # up to 20 seconds, the service needs a moment to start
    for _ in $(seq 20); do
      ! curl -fsS -m 5 -o /dev/null -H "Origin: https://$DOMAIN" "http://127.0.0.1:$PORT/health" 2> /dev/null || return 0
      sleep 1
    done
    return 1
  }
  OLD_ENV=$(mktemp)
  cp -p "$ENV_FILE" "$OLD_ENV"
  sed -i "s#^ALLOWED_ORIGINS=.*#&,https://$DOMAIN#" "$ENV_FILE"
  if ! systemctl restart "$APP" || ! accepts; then
    cp -p "$OLD_ENV" "$ENV_FILE"
    rm -f "$OLD_ENV"
    systemctl restart "$APP" || true
    fail "The leaderboard does not start with the new address, the previous settings are active again"
  fi
  rm -f "$OLD_ENV"
  echo "Done."
fi

step "Caddy site $DOMAIN"
BACKUP=$CADDYFILE.before-$APP-game
install -d -o root -g root -m 755 "$SITES_DIR"
# $APP.caddy is the previous address of the leaderboard
SITE_FILE=$SITES_DIR/$APP-game.caddy
OLD_SITE=$(mktemp)
[ ! -f "$SITE_FILE" ] || cp "$SITE_FILE" "$OLD_SITE"
cp -p "$CADDYFILE" "$BACKUP"
site > "$SITE_FILE"
grep -qF "import $SITES_DIR/*.caddy" "$CADDYFILE" || printf '\nimport %s/*.caddy\n' "$SITES_DIR" >> "$CADDYFILE"
# The games run behind the same Caddy: anything that does not check out is taken back
if ! caddy validate --config "$CADDYFILE" --adapter caddyfile || ! systemctl reload caddy; then
  cp -p "$BACKUP" "$CADDYFILE"
  if [ -s "$OLD_SITE" ]; then cp "$OLD_SITE" "$SITE_FILE"; else rm -f "$SITE_FILE"; fi
  systemctl reload caddy || true
  fail "Caddy does not accept the site, the previous configuration is active again"
fi
rm -f "$OLD_SITE"

echo
echo "Done. Caddy now gets the certificate, the game appears with the first deployment."
