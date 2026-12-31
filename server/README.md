# Leaderboard

Service for the shared leaderboard of the daily shift. It runs on the server of [Quadrant Reign](https://github.com/enr-beck/quadrant-reign) without sharing anything with the game there except the machine and Caddy. Rules, privacy and next steps are in [phase 007](../planning/phase-007-leaderboard.md).

Only uses what Node.js brings along (22.13 or later), including SQLite. The points come from [`src/game/points.js`](../src/game/points.js), the game uses the same function.

## Files

| File | Content |
|---|---|
| `main.js` | Start, cleaning up every hour |
| `app.js` | Requests and answers |
| `rules.js` | What is accepted: names, dates, results |
| `store.js` | Database |
| `limiter.js` | Limits per address |
| `backup.js` | Daily copies of the database |
| `admin.js` | Administration by command |
| `config.js` | Settings and limits |
| `deploy/` | `setup.sh` once as root, `deploy.sh` for every deployment, `monitor.sh` for the check from outside, `*offsite*` for the copies on a PC |

## Locally

`npm run leaderboard` starts it on `http://127.0.0.1:8795` with the database `leaderboard.db` in the current folder. `node tests/server.ts` checks it, `npm test` includes that.

## Requests

The browser creates a random key of 32 to 64 characters (`A–Z a–z 0–9 _ -`) and sends it as `Authorization: Bearer <key>`. All answers are JSON, errors are `{ "error": "<code>" }`.

| Request | Body | Answer |
|---|---|---|
| `PUT /v1/player` | `name` | `name` as stored |
| `DELETE /v1/player` | | deletes the player and all their results |
| `POST /v1/runs` | `date`, `conditions` | `run`, send it at the start of a run |
| `POST /v1/results` | `run`, `time`, `kills`, `bonus`, `won` | `points`, `improved` and the board |
| `GET /v1/board?date=&conditions=` | | `rows` (the best 50), `own` with `rank` or `null`, `total`. The key is optional here. |
| `GET /v1/imprint` | | `name`, `address`, `email` of the operator |
| `GET /health` | | `status`, `version`, `lastBackup` |

`conditions` are character, floor and workday of the shift, for example `hero/office/0`.

## Setting up the server

Once, on your own computer. The key only belongs to GitHub Actions and is allowed nothing but deploying this service.

```sh
ssh-keygen -t ed25519 -N "" -C cubicle-survivors-deploy -f deploy_key
scp server/deploy/setup.sh deploy_key.pub root@<server>:/root/
ssh root@<server> free -m     # at least 200 MB should be available
ssh root@<server> bash /root/setup.sh cubicle-survivors.5-222-85-223.sslip.io https://enr-beck.github.io /root/deploy_key.pub
```

Then in this repository under Settings → Secrets and variables → Actions:

| Name | Kind | Content |
|---|---|---|
| `LEADERBOARD_HOST` | variable | address of the server |
| `LEADERBOARD_SSH_KEY` | secret | content of `deploy_key`, delete the file afterwards |
| `LEADERBOARD_KNOWN_HOSTS` | secret | the same content as `DEPLOY_KNOWN_HOSTS` in quadrant-reign |

Start the first deployment under Actions → Deploy leaderboard → Run workflow. After that, every change to the service on `main` is deployed by itself. If the new version does not answer, the previous one comes back.

The name and address for the imprint are in `/etc/cubicle-survivors/imprint.json` and not in the repository. `setup.sh` copies them from Quadrant Reign if they are there.

The game shows the leaderboard once the variable `LEADERBOARD_URL` (`https://cubicle-survivors.5-222-85-223.sslip.io`) exists here too and `main` has been built again.

The new address of the game offers the leaderboard too, at `https://cubicle-survivors.softcapgames.com`, see [Publishing](../README.md#publishing). `deploy/setup.sh` adds that address to `ALLOWED_ORIGINS` in `/etc/cubicle-survivors/env`.

`setup.sh` adds one import line to the Caddyfile. `setup-server.sh` of quadrant-reign writes that file anew and has to contain the line too, see phase 007.

## Operation

As root on the server:

```sh
systemctl status cubicle-survivors
journalctl -u cubicle-survivors -n 100 --no-pager
cubicle-survivors-admin find <part of a name>
cubicle-survivors-admin block <id>          # gone from all boards, the player does not notice
cubicle-survivors-admin remove <id>         # deletes the player and their results
cubicle-survivors-admin rename <id> <name>
cubicle-survivors-admin backup
```

[`monitor-leaderboard.yml`](../.github/workflows/monitor-leaderboard.yml) looks at the service from outside, and GitHub sends an email when the service or its backup has a problem. The page of each run shows the state, the version and the age of the backup. It is scheduled twice an hour, but GitHub often skips runs, so an outage can go unnoticed for a few hours.

A copy of the database is made every day, seven are kept in `/var/lib/cubicle-survivors/backups`. To restore one:

```sh
systemctl stop cubicle-survivors
cd /var/lib/cubicle-survivors
mv leaderboard.db leaderboard.db.old && rm -f leaderboard.db-wal leaderboard.db-shm
install -o cubicle -g cubicle -m 640 backups/<file> leaderboard.db
systemctl start cubicle-survivors
```

## Copies outside the server

A PC fetches the daily backups over SSH and keeps them for 14 days, in the same way as in [quadrant-reign](https://github.com/enr-beck/quadrant-reign/blob/master/docs/offsite-backup.md). The server encrypts them with [age](https://github.com/FiloSottile/age) first. It only has the public key, and the PC does not need the private one to fetch. The privacy notice in the game names these copies and the 14 days.

Create the keys as described there, or use the ones that already exist. Then, once as root on the server:

```sh
scp server/deploy/setup-offsite.sh server/deploy/offsite-send.sh ssh-key.pub age-key.pub root@<server>:/root/
ssh root@<server> bash /root/setup-offsite.sh /root/ssh-key.pub /root/age-key.pub
```

Without `age-key.pub`, the script takes the public key that quadrant-reign uses on the server. Run it again after a change to `offsite-send.sh`, deployments do not update it.

Daily on the PC, for example with the Windows task scheduler. The script needs no other file of this repository:

```sh
node offsite-pull.mjs --host cubicle-offsite@<server> --key <ssh-key> --dir <folder>
```

It ends with 1 when something failed or the newest copy is older than two days. To restore a copy, decrypt it with `age -d -i age-key.txt -o leaderboard.db <file>.age`, bring it to the server and continue as above.

A player who deleted themselves is still in older copies. After restoring one, remove them again with `cubicle-survivors-admin remove`.
