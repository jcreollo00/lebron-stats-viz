# lebron-stats-viz

Interactive split-screen comparison of LeBron James with other NBA greats (ICS/CINE 484 final project).
Pick a player and a season on each side to see per-game stats (PTS, REB, AST, FG%, 3PT%, BLK), the team, and every accolade earned up to that season.

**Live site:** `https://<your-github-username>.github.io/lebron-stats-viz/`

## Run locally
No build step. Open `index.html` in a browser (or run `python3 -m http.server` and visit http://localhost:8000).

## Structure
- `index.html` – page and list of player data files
- `css/style.css`, `js/app.js` – look and behavior
- `data/<player>.js` – one file per player (stats by season + accolades)
- `images/players/` – optional photos (see its README)

## Team workflow
1. Never edit `main` directly. Create a branch: `git checkout -b add-<player>`.
2. Make your change, commit, push, and open a Pull Request.
3. A teammate reviews it and merges. GitHub Pages redeploys automatically.

Adding a player? See [CONTRIBUTING.md](CONTRIBUTING.md).

## Publishing (one time)
Settings → Pages → Source: *Deploy from a branch* → Branch `main`, folder `/ (root)` → Save.
Add teammates under Settings → Collaborators.

## Data notes
Per-game regular-season stats are from Basketball-Reference.com; honors are from Basketball-Reference and Wikipedia. Only completed seasons are included.

## Live stat box
Below the two players, a "Live stat box" shows the selected player's in-game line and the full box score while his team is playing (it refreshes every 20 seconds during a game).
- Only players with `active: true` in their data file are looked up. Retired players show a short message.
- Data comes from ESPN's public (unofficial) NBA feed, matched to the player by name. There is nothing to sign up for.
- No game on? Click **Preview with sample game** (or open the site with `?liveDemo=1`) to see the layout with clearly labeled sample numbers.
- If a browser ever blocks the feed, set `window.LIVE_API_BASE` to a proxy URL before `js/live.js` loads (see the top of `js/live.js`).
