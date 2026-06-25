# HA MASS Card

A custom Home Assistant Lovelace card that connects **directly** to a
[Music Assistant](https://music-assistant.io/) server via WebSocket — bypassing the
limited HA-MA integration — to provide a full-featured player UI inspired by
[LMS-Material](https://github.com/CDrummond/lms-material).

It can **additionally** control **Lyrion Media Server (LMS / squeezebox)** players that are
exposed through Home Assistant's `squeezebox` integration — entirely over the existing HA
connection (no second server connection, no token). MA and LMS players appear side by side in
the **same UI** with the same look and feature set; you can also run the card with **LMS players
only** (no Music Assistant at all).

![HACS](https://img.shields.io/badge/HACS-Custom-orange.svg)
![Version](https://img.shields.io/github/v/release/x-ingo/ha-mass-card)

## Features

- **Now Playing** — album art, track info, progress bar with seek, play/pause/skip,
  shuffle & repeat
- **Queue** — full queue view with history (past tracks dimmed), click to jump
- **Browse** — hierarchical navigation through all MA providers (Spotify, local library,
  radio, …) with hover actions (play now / play next / add to queue)
- **Grouping** — sync/ungroup players from the header (within the same platform)
- **Multi-player** — player selector in the header, per-player volume control
- **Browse cache** — navigating back is instant (results cached per session)
- Direct WebSocket connection; no dependency on the HA Music Assistant integration

### LMS / squeezebox players (via Home Assistant)

When configured with `ha_players`, the card also drives `media_player` entities from the
`squeezebox` integration — over the HA connection only:

- **Full parity** with the MA players: now playing, transport, volume, power, shuffle/repeat,
  grouping, full editable queue (history + upcoming, reorder, remove, "play from here") and
  browse — **including LMS apps such as the Spotify ("Spotty") app**
- **Graceful degradation** — for a generic (non-squeezebox) `media_player` the queue tab is
  hidden automatically; everything else keeps working
- MA is optional: the card runs with LMS players alone

## Requirements

- Home Assistant with a working Lovelace dashboard
- **For Music Assistant players:** a [Music Assistant](https://music-assistant.io/) server
  reachable from your browser (tested with MA 2.x, WebSocket API schema ≥ 27)
- **For LMS players (optional):** the `squeezebox` integration set up in HA so the players show
  up as `media_player` entities (tested with HA 2026.6, LMS 9.2). The full queue uses the
  `squeezebox.call_query`/`call_method` services that integration provides.

At least one of the two sources (MA `url` or `ha_players`) must be configured.

## Installation

### Via HACS (recommended)

1. Open HACS → **Frontend** → ⋮ menu → **Custom repositories**
2. Add `https://github.com/x-ingo/ha-mass-card` — category **Lovelace**
3. Install **HA MASS Card**
4. Add the resource in HA: **Settings → Dashboards → Resources → Add resource**
   - URL: `/hacsfiles/ha-mass-card/ha-mass-card.js`
   - Type: **JavaScript module**
5. Reload the browser

### Manual

1. Download `ha-mass-card.js` from the [latest release](https://github.com/x-ingo/ha-mass-card/releases/latest)
2. Copy it to `<config>/www/ha-mass-card.js`
3. Add as resource: URL `/local/ha-mass-card.js?v=1`, type **JavaScript module**

> **Cache-busting (important for the iOS/Android companion app):** the app caches the resource
> aggressively. Register the URL **with a version query** (`?v=1`) and **bump the number on every
> update** (Settings → Dashboards → Resources). Without this the app keeps serving an old build.
> The browser console prints `ha-mass-card vX.Y.Z` so you can verify which build is loaded.
> On iOS you may need to reset the app's frontend cache once to drop a stuck old version.

## Configuration

### Visual editor (recommended)

The card appears in the dashboard **"Add card"** picker as *"Music Assistant Card"*.
Selecting it opens a graphical editor (`ha-form`) with fields for the (optional) server URL,
the API token, a **player dropdown** that auto-populates once URL + token are valid, and an
**LMS-/HA-player picker** (`ha_players`) to add `media_player` entities.

### YAML

```yaml
type: custom:ha-mass-card
# Music Assistant (optional — omit for an LMS-only card):
url: ws://192.168.1.10:8095/ws    # WebSocket URL of your MA server
token: eyJh...                     # MA access token (omit if no auth required)
player_id: Living Room             # optional: default player (MA player_id)
# LMS / HA media_player entities (optional — controlled via the HA connection):
ha_players:
  - media_player.living_room
  - media_player.kitchen
height: 500                        # optional: card height in px (default 500)
```

Configure `url`, `ha_players`, or both. With both, MA and LMS players share one selector.

### Finding your MA token

In Music Assistant open **Settings → Authentication** and create an access token.

## Development

```bash
git clone https://github.com/x-ingo/ha-mass-card.git
cd ha-mass-card
npm install
npm run dev        # watch mode
npm run build      # production build → dist/ha-mass-card.js
```

## License

[MIT](LICENSE)
