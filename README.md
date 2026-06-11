# HA MASS Card

A custom Home Assistant Lovelace card that connects **directly** to a
[Music Assistant](https://music-assistant.io/) server via WebSocket — bypassing the
limited HA-MA integration — to provide a full-featured player UI inspired by
[LMS-Material](https://github.com/CDrummond/lms-material).

![HACS](https://img.shields.io/badge/HACS-Custom-orange.svg)
![Version](https://img.shields.io/github/v/release/x-ingo/ha-mass-card)

## Features

- **Now Playing** — album art, track info, progress bar with seek, play/pause/skip,
  shuffle & repeat
- **Queue** — full queue view with history (past tracks dimmed), click to jump
- **Browse** — hierarchical navigation through all MA providers (Spotify, local library,
  radio, …) with hover actions (play now / play next / add to queue)
- **Multi-player** — player selector in the header, per-player volume control
- **Browse cache** — navigating back is instant (results cached per session)
- Direct WebSocket connection; no dependency on the HA Music Assistant integration

## Requirements

- Home Assistant with a working Lovelace dashboard
- [Music Assistant](https://music-assistant.io/) server reachable from your browser
  (tested with MA 2.x, WebSocket API schema ≥ 27)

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
3. Add as resource: URL `/local/ha-mass-card.js`, type **JavaScript module**

## Configuration

Add a card to your Lovelace dashboard:

```yaml
type: custom:ha-mass-card
url: ws://192.168.2.102:8095/ws   # WebSocket URL of your MA server
token: eyJh...                     # MA access token (omit if no auth required)
player_id: KiZiTo                  # optional: default player queue ID
```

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
