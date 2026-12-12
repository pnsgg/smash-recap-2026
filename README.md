# StartRecap 2026

Your 2026 season on start.gg, as a recap. Search a player or a tournament organizer and get their year: results,
best finishes, rivals, characters, and as an organizer the tournaments, games and series they ran. Each recap
plays as an animated video in the browser and downloads as one image to post.

Live at [startrecap.gg](https://startrecap.gg).

<table align="center">
  <tr>
    <td align="center" width="33%">
      <img src="docs/images/player-ultimate.png">
      <br><sub>Super Smash Bros. Ultimate</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/images/player-melee.png">
      <br><sub>Super Smash Bros. Melee</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/images/player-brawl.png">
      <br><sub>Super Smash Bros. Brawl</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="docs/images/player-rivals-of-aether.png">
      <br><sub>Rivals of Aether</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/images/player-rivals-of-aether-ii.png">
      <br><sub>Rivals of Aether II</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/images/player-tekken-8.png">
      <br><sub>TEKKEN 8</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="docs/images/player-street-fighter-6.png">
      <br><sub>Street Fighter 6</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/images/player-2xko.png">
      <br><sub>2XKO</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/images/organizer-cagt.png">
      <br><sub>Tournament organizer</sub>
    </td>
  </tr>
</table>

Games covered:
- Super Smash Bros
  - Ultimate
  - Melee
  - Brawl
- Rivals of Aether
  - Rivals of Aether
  - Rivals of Aether II
- TEKKEN
  - TEKKEN 8
- Street Fighter
  - Street Fighter 6
- 2XKO
  - 2XKO

## How it works

A Bun monorepo:

| Path              | What it is                                                                                                                                                   |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `apps/api`        | [Elysia](https://elysiajs.com) API on Bun. Fetches a season from start.gg, computes the recap, caches it in Redis. In production it also serves the website. |
| `apps/web`        | The website, [React Router](https://reactrouter.com) in framework mode (server rendered), with link-preview images.                                          |
| `apps/remotion`   | The recap video and the downloadable image, made with [Remotion](https://www.remotion.dev). The website plays and renders them in the browser.               |
| `packages/shared` | Types, the list of games and sample recaps shared by the other packages.                                                                                     |

```
browser ──► web (React Router) ──► api (Elysia) ──► start.gg
               │                      │
               └── Remotion player    └── Redis (recaps cached 24 h, season stats)
```

The API reads start.gg's public site endpoint, so **no start.gg API key is needed**.

## Requirements

- [Bun](https://bun.sh) 1.x
- Redis 7, for the cache and the season stats (the `dev` Compose profile starts one)
- Docker, for Redis and to build or run the production image
- **The UltRank database**, only to update tournament tiers (see [UltRank tiers](#ultrank-tiers)). The
  repository already has the imported data, so you don't need it to run the app.

## Getting started

```bash
bun install
docker compose --profile dev up -d
```

This starts Redis on `localhost:6379` and RedisInsight on http://127.0.0.1:5540 to look into the cache. Then run the API and the website in two terminals:

```bash
# apps/api: the API on http://localhost:3001
cd apps/api
RECAP_YEAR=2026 bun run dev
```

```bash
# apps/web: the website on http://localhost:5173, talking to the API above
cd apps/web
API_URL=http://localhost:3001 VITE_API_URL=http://localhost:3001 bun run dev
```

Open http://localhost:5173 and search a player.

To work on the video or the image alone, with sample data:

```bash
cd apps/remotion
bun run dev        # Remotion Studio
```

### Environment variables

| Variable        | Used by       | Default                  | What it does                                                                                   |
| --------------- | ------------- | ------------------------ | ---------------------------------------------------------------------------------------------- |
| `RECAP_YEAR`    | api           | none, required           | The season the recaps cover.                                                                   |
| `PORT`          | api, web      | `3001`                   | The API's port. The web server also uses it to reach the API on the same machine.              |
| `REDIS_URL`     | api           | `redis://localhost:6379` | Redis for the cache and the season stats (read by Bun).                                        |
| `WEB_BUILD_DIR` | api           | `../web/build`           | The website build the API serves. When it is missing, the API serves the API only.             |
| `API_URL`       | web (server)  | `http://localhost:$PORT` | Where the website's server finds the API.                                                      |
| `VITE_API_URL`  | web (browser) | the site's own origin    | Where the browser finds the API. Only needed in development, when they are on different ports. |
| `SITE_URL`      | web           | the request's origin     | The public address used in link previews. Set it in production.                                |

## API

All under `/api/v1`:

| Route                                      | Returns                                             |
| ------------------------------------------ | --------------------------------------------------- |
| `GET /players/search?gamertag=…`           | Players matching a tag.                             |
| `GET /players/:slug/recap?videogameId=…`   | A player's recap for one game (`1386` is Ultimate). |
| `GET /players/:slug/summary`               | A short summary of the player, for link previews.   |
| `GET /tournament-organizers/:slug/recap`   | An organizer's recap.                               |
| `GET /tournament-organizers/:slug/summary` | A short summary of the organizer.                   |
| `GET /stats`                               | How many recaps were made this season.              |

`:slug` is the start.gg user slug (the `user/xxxxxxxx` part of a profile URL).

## UltRank tiers

In Ultimate, a player's best finishes show the tournament's **UltRank tier** (SP, P+, P, S+, S, A+, A, B+, B, C, D),
like UltRank's own player cards. Events UltRank does not rank (too small, weeklies, other games, or newer than the
last import) show none.

The scores come from UltRank's season database,
[kenniky/ultrank-database](https://github.com/kenniky/ultrank-database) (`ur_db_2026.zip`, a SQLite file). The tier
thresholds come from [SmashWiki's UltRank 2026 page](https://www.ssbwiki.com/UltRank_2026), since the database only
stores scores. Both are kept in `apps/api/src/libs/ultrank/`.

The API doesn't read the database itself. A script imports it into `tournaments.json`, which is committed and bundled
with the server. The `Update UltRank scores` workflow runs the import every day and opens a pull request when the
scores change; merging it releases them. To run it by hand when a new database is published:

1. Download the latest `ur_db_2026.zip` and unzip it.
2. Import it:

   ```bash
   cd apps/api
   bun run ultrank:import ~/Downloads/ur_db_2026.db
   ```

3. Commit `apps/api/src/libs/ultrank/tournaments.json` and deploy. Cached recaps expire within a day, then show the
   new tiers.

Keep the `.db` file out of the repository.

## Tests

```bash
bun run typecheck   # every package
bun run test        # every package
```

CI runs both on every pull request and builds the Docker image.

## Production

One container serves the API and the website, built from `apps/api/Dockerfile`. Docker Compose runs it with Redis,
the app on http://localhost:3003:

| Profile | Command                                        | Starts                                                                 |
| ------- | ---------------------------------------------- | ---------------------------------------------------------------------- |
| `prod`  | `docker compose --profile prod up -d`          | The published image, `ghcr.io/pnsgg/smash-recap-2026:main`, and Redis  |
| `local` | `docker compose --profile local up -d --build` | An image built from your checkout, `smash-recap-2026:local`, and Redis |
| `dev`   | `docker compose --profile dev up -d`           | Redis and RedisInsight only, for [Getting started](#getting-started)   |

`APP_TAG` picks the published image's tag, for example `APP_TAG=smash-recap-v1.10.0`. The `main` tag follows every
push to `main`. `RECAP_YEAR` (default `2026`) and `SITE_URL` (default `https://startrecap.gg`) are passed to the
app. Redis keeps its data in the `redis-data` volume, so the cache and the season stats survive a restart.

Releases are made with [release-please](https://github.com/googleapis/release-please): merging its pull request
on `main` tags a version and publishes the image to the GitHub Container Registry.

## Credits

- Data: [start.gg](https://www.start.gg).
- Tournament tiers: [UltRank](https://www.ssbwiki.com/UltRank), through
  [kenniky/ultrank-database](https://github.com/kenniky/ultrank-database).
- Character art, each © its owner:
  - Super Smash Bros. © Nintendo, from [start.gg](https://www.start.gg).
  - Rivals of Aether © Aether Studios, from [rivalsofaether.com](https://rivalsofaether.com).
  - Rivals of Aether II © Offbrand Games, from the [Dragdown wiki](https://dragdown.wiki/wiki/RoA2).
  - TEKKEN 8 © Bandai Namco Entertainment, from [Tekken Warehouse](https://tekkenwarehouse.com/tekken8/).
  - Street Fighter 6 © Capcom, from [streetfighter.com](https://www.streetfighter.com/6/character).
  - 2XKO © Riot Games, from the [2XKO Wiki](https://wiki.play2xko.com).
- Super Smash Bros. Ultimate stage art © Nintendo, ripped by Random Talking Bush, from
  [The Spriters Resource](https://www.spriters-resource.com/nintendo_switch/supersmashbrosultimate/).
