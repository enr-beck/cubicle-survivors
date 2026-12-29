# Phase 007: Shared leaderboard for the daily shift

**Status:** done, live since 2026-12-27. Enrico confirmed the approach on 2026-12-27: the leaderboard runs on the server of [Quadrant Reign](https://github.com/enr-beck/quadrant-reign). Limits, retention times and names below are suggestions by Claude.

## Approach
- **A service of its own** next to the game worlds, with its own address, database, users and deployment. It shares nothing with Quadrant Reign except the machine and Caddy.
- **The game stays on GitHub Pages.** Saves belong to the address of the page, moving it would lose them.
- **Address:** `https://cubicle-survivors.5-222-85-223.sslip.io`. A domain of its own only changes the Caddy site and one setting of the build.
- **Memory:** The server has 1 GB. On 2026-12-20, about 525 MB were available with three worlds. The service is limited to 150 MB.

## Rules
- **Only the daily shift.** Everyone has the same conditions there and purchases don't count. The boss marathon could follow.
- **Voluntary:** Nothing is sent before a player has chosen a name. There is no account. The browser keeps a random key, the server only stores its hash.
- **Enemies only count until 17:00** (Enrico, 2026-12-27), see [decisions](decisions.md#points-of-the-daily-shift).
- **Best attempt of the day** counts, the earlier one in case of a tie.
- **Same conditions, same board:** A board belongs to a date and its conditions (character, floor, workday). If an update of the game changes the conditions during the day, there are two boards instead of an unfair one.
- **Offline:** The game works as before. A run that started without the server is not ranked.
- **Names:** 2 to 16 letters, digits, spaces and `. _ -`. Two players may have the same name. Enrico can remove players.

## Cheating
The game runs in the browser, so a skilled cheater cannot be stopped. The service rejects simple forgeries:
- Points are calculated on the server from time, enemies, bosses and win, with the same function as in the game.
- A run is registered at its start and can be submitted once. At least as much time as the run claims must have passed.
- Values that cannot occur in the game are rejected, for example a win before 17:00.
- Requests are limited per address.

## Privacy
- **Stored:** name, hash of the key, results. **Deleted:** results after 90 days, players without results along with them. Players can delete everything from the game.
- **IP addresses** are only kept in memory for the limits and are not logged. Caddy writes no access log.
- **Before going live** the game needs a privacy notice and an imprint. As with Quadrant Reign, name and address of the operator stay out of the repository and are read from the server.

## Pull requests
All three are merged (2026-12-27): #105, #107 and quadrant-reign#57. #112 announced the leaderboard to players.

1. **Service:** `server/` with database, checks, backup, administration, setup script and deployment. Without the settings in GitHub, nothing is deployed.
2. **Game:** choosing a name, board on the screen of the daily shift, own rank after the run, privacy notice and imprint, in all four languages. Hidden as long as the build has no server address (`VITE_LEADERBOARD_URL`). The service hands out the imprint, so the operator's details stay on the server.
3. **quadrant-reign:** `setup-server.sh` writes the whole Caddyfile, so it needs `import /etc/caddy/sites/*.caddy`. Otherwise the next run removes the leaderboard.

## Going live
Planned for after the opening of Vega and Altair. Enrico moved it forward on 2026-12-27. The service has been running since then: about 17 MB of memory, 448 MB still available, all three worlds unaffected. Steps 1 to 3 are done, players see the leaderboard since #112. Step 4 is done as well: the monitoring runs, and since 2026-12-27 Enrico's PC fetches the copies daily at 19:15. A copy was decrypted as a test.

1. Check the available memory with all worlds running.
2. Enrico runs `server/deploy/setup.sh` once as root and stores the settings in GitHub, see [server/README.md](../server/README.md).
3. First deployment, then the build of the game gets the address through the variable `LEADERBOARD_URL`. The changelog announces the leaderboard to players at that point.
4. Afterwards: `monitor-leaderboard.yml` checks `/health`, and Enrico's PC keeps encrypted copies of the backups for 14 days, both in [server/README.md](../server/README.md). The copies start only after the privacy notice names them.

## New address
Since the game moves to `cubicle-survivors.softcapgames.com`, the leaderboard is offered there too, so both have the same address. The key of the player is part of the save that comes along, so everyone keeps their name and results. The first address stays for older versions of the game.
