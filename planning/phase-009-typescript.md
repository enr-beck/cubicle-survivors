# Phase 009: TypeScript

**Status:** commissioned by Enrico on 2026-12-29, the six steps were confirmed on the same day. All six steps are built.

A conversion only: behaviour, looks, texts, saves, random sequences and public addresses stay the same. So there is no changelog entry and no new version. Every step is a pull request of its own that runs and can be merged by itself, and the next one starts when the previous one is merged.

| Step | Content |
|---|---|
| 1 | Setup (`tsconfig.json`, `npm run typecheck`, CI), shared types in `src/types.ts`, `util`, `canvas`, `input`, `settings`, `save` and `state` |
| 2 | `src/data/`, `src/lang/` and `i18n` |
| 3 | `src/game/` |
| 4 | `src/ui/` and the remaining modules directly in `src/`, including the service worker |
| 5 | `src/graphics/` |
| 6 | Tests and configuration |

## Decisions
- **`server/` and `src/game/points.js` stay JavaScript.** The server loads both directly with Node and is deployed automatically. The types for `points.js` are in `points.d.ts`. So `allowJs` stays on at the end as well, because the tests load the server.
- **Files are renamed in a commit of their own,** so that their history stays intact.
- **`src/ambient.d.ts` makes `JSON.parse` return `unknown`** and lets `Object.keys` keep the names of the keys. Both only exist for the type check.
- **The shapes in `src/types.ts` were measured:** a bot played 37 runs on all floors, and a script recorded which fields every object in `game` really has. What did not occur there comes from reading the code. Steps 3 to 6 corrected details.
- **Names come from the data:** `WeaponId`, `FoeId` and the like are the keys of the tables in `src/data/`. A table is first checked as written (`satisfies`), then exported with the same type for every entry, so that `requires` or `pause` can be read from all of them. This disappears in the build.
- **Texts:** the type `Texts` comes from `src/lang/de.ts`. A missing or additional text in another language fails the type check.
- **Values that an enemy only gets when it needs them** stay optional in `Foe`. Comparisons read them with `|| 0`, as in the rest of the code. `!` is only there where the value was set before, for example `e.next` during an attack.
- **Values of a weapon** come from `weaponLevel` as `WeaponValues` with five numbers, although some weapons have fewer. Every weapon reads only its own fields.
- **The service worker is checked on its own** with `tsconfig.worker.json`, because it lives in another environment than the page. `vite.config.ts` translates it for the build, its public name stays `service-worker.js`.
- **Values from the page** such as `data-k` and what the leaderboard answers are named with `as`, because `index.html`, the screens and `server/` belong to this repository.
- **Drawings** are functions of the type `Paint` in `src/graphics/types.ts`, the tables of drawings consist of them. What `render.ts` sorts from back to front is a list whose number says which type the thing has.
- **Drawing runs in every frame,** so it compares optional values with `e.wet && e.wet > 0`: for the usual enemy without the value that is still a single check, and inside the condition the value is known.
- **`game.p` counts as always there** although it is empty before the first run. That is the only `@ts-expect-error` in the game.
- **One `tsconfig.json` for the game, the tests and the configuration.** The types of Node come from `@types/node`. They are therefore known in `src/` too, but nothing there uses them.
- **`window.test` has the type `TestAccess`,** derived from the object in `src/main.ts`. Renaming something there fails the type check in the tests.
- **In the tests, `!` stands for "must be there",** because the test fails anyway if it is not. Comparisons of optional values use `|| 0` as in the game. Tables in loops get `as const`, so that names in them count as names.
- **`tests/check.ts` contains the second `@ts-expect-error`:** the check of the pen at the highest tier sets `p.hp = p.maxHp`, but the field is called `mh`. The health becomes `undefined` there, which only keeps the player from being defeated. Left as it was, because this phase changes no behaviour.

## What converting the server would need
Not part of this phase, only described. `server/` has eight modules with about 630 lines, plus `src/game/points.js`. It uses no libraries and nothing that Node cannot strip, so the types themselves are the smaller part.

- **Node version:** Node runs TypeScript without a flag from 22.18 and 23.6 on. `setup-server.sh` of quadrant-reign installs Node 24 and the workflow checks with 24 as well, so nothing has to be installed. `node --version` on the server confirms it before the change. `setup.sh` still accepts 22.13 and would have to ask for 22.18, `server/README.md` too. There is no build step: the `.ts` files are deployed as they are.
- **Service:** `setup.sh` has written `server/main.js` into the systemd unit and `server/admin.js` into the command `cubicle-survivors-admin`. The deploy user may only restart the service, so a new path would need `setup.sh` once more as root.
- **Falling back to older versions:** this is what decides. `deploy.sh` switches the link `current` back to the previous release if the new one does not answer, and three releases are kept. A unit that starts `main.ts` could not start an older release with `main.js`, and the old unit could not start a new one. So `server/main.js` and `server/admin.js` should stay as small JavaScript files that only import `main.ts` and `admin.ts`. Then neither the unit nor the admin command changes, and every release starts in both directions.
- **Deployment:** `deploy.sh` loads `./server/app.js` before it switches, that becomes `app.ts`. The script comes along with every deployment and only ever checks the release that comes with it. If Node were too old, it would stop there, before anything is switched. In the workflow the path of `points.js` changes, in the trigger and in the archive. `tests/server.ts` has a release with `server/app.js` for the dry run of the deployment.
- **`src/game/points.js`** becomes `points.ts` and `points.d.ts` goes. Game and server have to change in the same pull request.
- **Imports:** types from `src/` only with `import type`, because the archive contains nothing else from there.
- **Memory:** removing the types costs about 15 MB more at the start (36 to 51 MB for an empty process). The service may use 150 MB, so its use should be looked at after the first deployment.
- **Stays JavaScript:** `deploy/offsite-pull.mjs`, because it is copied to a PC on its own and runs there with whatever Node is installed.
- **Afterwards:** `server` into `include` of `tsconfig.json`, and `allowJs` is only needed for `main.js` and `admin.js`.

It would be one pull request of its own. The first deployment is the only risky moment, and the previous version comes back by itself if it fails. Going back later works with a revert on `main`, which deploys the JavaScript version again. The database does not change.

## Checking a step
Build the version before and after with `npx vite build --minify false` and compare the scripts in `dist/assets/`. Types disappear in the build, so only lines that were really changed may differ. For the drawings, also record all calls to the canvas while seeded days are played, before and after they have to be identical.
