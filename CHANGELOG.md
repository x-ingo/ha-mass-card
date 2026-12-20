# Changelog

All notable changes to this project are documented here.
The format is based on [Keep a Changelog](https://keepachangelog.com/),
and this project adheres to [Semantic Versioning](https://semver.org/).

## [0.14.1] - 2026-12-20

### Fixed
- Synced MA players (`synced_to` another player) now show and control the leader's queue.
  Their own queue stays idle while grouped, so the card showed a stale item (e.g. an old radio
  station with ever-growing elapsed time, play button instead of pause, no cover). Transport,
  seek, queue editing, playing from Browse and the "playing" marker in the player list follow
  the leader.

## [0.14.0] - 2026-12-20

### Added
- **Global music search** for Music Assistant players: magnifier button in the Browse header
  runs `music/search` across library, Spotify, RadioBrowser etc. Results are listed by type
  (artists, albums, tracks, playlists, radio, podcasts, audiobooks) with a type label.
- Containers from search results open via the item API (`album_tracks`, `artist_albums`,
  `playlist_tracks`, `podcast_episodes`) — MA's `music/browse` only knows folder paths and
  answers item URIs with "Invalid subpath". Audiobook hits play directly.
- Squeezebox players (LMS via HA): the same magnifier searches Spotify through the LMS app
  SpotOn/Spotty — its search node is located automatically (root or one level below "Suche").
- MA players that are only configured via `ha_players` (HA platform `music_assistant`) use the
  MA search; hits are played through `media_player.play_media` with the raw MA URI.
- Switching players discards global search results (their URIs belong to the old source).

## [0.13.1] - 2026-10-15

### Changed
- Browse and Queue now share the Playing look: transparent toolbar, mini-player and bottom
  navigation over a blurred cover background on all tabs, so switching tabs no longer flips
  between an accent-coloured frame and a white middle.

## [0.13.0] - 2026-10-15

### Changed
- **Lyrion-Material mobile look & behaviour.** Accent-coloured 48 px toolbar (menu → player list,
  volume button with percentage, round play/pause), 52 px bottom navigation with pill indicator
  (Durchsuchen / Wiedergabe / Warteschlange), mini-player (progress line + "title • artist")
  above the navigation on Browse/Queue. Colours follow the HA theme.
- **Playing:** large rounded cover on a blurred cover background, title / "von artist" /
  "aus album", "N von M", thin progress bar, filled round play/pause.
- **Queue:** 70 px rows with cover, title, artist, album and duration; current track highlighted
  with a play badge (past tracks no longer dimmed); shuffle/repeat in a sub-toolbar; scrolls to the
  current track on open. LMS queue rows show a cover when `artwork_url` is browser-loadable.
- **Browse:** bold title bar, 70 px list rows, compact 3–4 column grid; a ⋮ menu (play / play next /
  add to queue) replaces the hover-only buttons, so it works on touch.
- **Volume popover:** the speaker icons beside the slider step the volume by −5 / +5.

### Fixed
- Broken images for HA media sources (Camera, TTS, …): their `/api/brands/…` thumbnails return 403
  without an HA token; they now map to matching mdi icons, and any image that fails to load falls
  back to an icon instead of a broken-image glyph.
- Player menu and volume popover were hidden behind the content on the Playing tab.

## [0.12.2] - 2026-06-26

### Fixed
- **Gray cover tiles in app browse:** cover art now comes from the CDN URL embedded in LMS
  `/imageproxy/<url>/…` thumbnails (loads directly). Plugin-local glyphs (`plugins/<app>/…`),
  which need the LMS origin and can't be served from the HA frontend, now fall back to the default
  media icon instead of a broken gray image.

## [0.12.1] - 2026-06-26

### Added
- **Search inside LMS plugin apps (e.g. Spotify via Spotty).** Tapping a search entry
  (`type:"search"`) opens an inline search bar in the Browse header; results (tracks **and**
  categories like Artists/Albums/Playlists) appear in the normal browse list. Tracks play/enqueue
  via their stable `spotify://` URL (F2/F4 work unchanged); categories are navigable.
  - App content (`app-*`) is now browsed via raw LMS RPC (`squeezebox.call_query <app> items …
    want_url:1`) instead of HA's `browse_media`, which strips search nodes and stream URLs.
  - New `Backend.search(searchPath, term)`; the LMS backend issues the search at the search node
    with `search:<term>` and resolves the result from the shared `query_result` attribute (the
    queue poll is briefly suspended to avoid contention).

## [0.11.6] - 2026-06-26

### Fixed
- **LMS Queue tab now refreshes live** when the playlist changes (any insert/append/remove, from
  this card or elsewhere). Root cause: `updateHass` emitted only `players`/`queues` on a state
  change, never `queue-items`, so the item list only reloaded on initial load / tab switch / page
  reload. It now tracks a per-entity queue signature (`playlist_timestamp`/`cur_index`/length) and
  emits a targeted `queue-items` event only when the playlist actually mutates — no reload needed.

## [0.11.5] - 2026-06-26

### Fixed
- **LMS queue did not refresh after Play/Next/Add** (incl. the new F4 container actions): the LMS
  `playMedia` now triggers a fresh queue poll right after `play_media` — like `playIndex`/move/
  delete already did — plus a delayed second poll, since plugin containers (Spotty) populate the
  queue asynchronously. Previously the Queue tab only updated on the next 5 s poll or a reload.

## [0.11.4] - 2026-06-26

### Added
- **F4 now also works for LMS plugin-app containers** (e.g. Spotify-via-Spotty playlists).
  Home Assistant reports these nodes as non-playable `directory` items (`can_play=false`), so
  they have no nav-type `uri` — yet `media_player.play_media` *does* play them by their encoded
  browse path (verified). The header Play/Next/Add buttons now appear inside such a container
  when its loaded children are all playable, and act on the whole list. Pure navigation folders
  (Spotty "Search"/"Genres", app roots) stay without the buttons.
  - New optional backend hook `folderPlayUri(item)`: the LMS backend returns a folder's encoded
    path as a playable target; the Music Assistant backend returns nothing (its folders aren't
    playable as a unit).

### Fixed
- Card version is now injected from `package.json` at build time (Vite `define`) instead of a
  hard-coded constant, so the console banner always reflects the actual build.

## [0.11.0] - 2026-06-26

### Added
- **Container actions in the Browse header (F4):** when inside a playable container
  (album / playlist / artist), the header shows the same three buttons as on the cover/row
  items — **Play now** (replaces the queue), **Play next**, **Add to queue** — acting on the
  *whole* list. Previously a complete album/playlist could not be enqueued in one step.
  - Hidden in plain folders (Browse root, New Releases, Genres & Moods) that have no single
    playable URI, and while loading / on error / for an empty list.
  - Disabled with a "no player selected" tooltip when no player is chosen.

## [0.10.1] - 2026-06-25

### Fixed
- Cold-load race between the Music Assistant and LMS sources could pre-select a Music Assistant
  player (and show its Browse tree) until a page reload. The selection now follows a playing
  device once data from all sources has arrived (until you pick one manually), and the Browse
  tab is reset to the correct source whenever the active source changes.

## [0.10.0] - 2026-06-25

### Added
- Visual editor field **`ha_players`** (multi-entity picker, `media_player` domain); the MA
  `url` is no longer required in the editor, so an LMS-only card can be configured from the UI.
- **Graceful degradation:** the Queue tab is hidden when the selected player has no full,
  editable queue (Music Assistant always; LMS only for genuine `squeezebox` entities). The
  LMS queue poll runs only for queue-capable entities.

### Removed
- Misleading global "turn all on/off" action from the player menu (its scope was not obvious);
  power is toggled per player from each row.

## [0.9.0] - 2026-06-25

### Added
- **Full editable LMS queue** via `squeezebox.call_query`/`call_method`: history + upcoming,
  reorder (drag), remove, and "play from here", with a lightweight poll for the active player.

## [0.8.0] - 2026-06-25

### Added
- **LMS browse** via `media_player/browse_media`, including LMS apps such as the Spotify
  ("Spotty") app; play/enqueue via `media_player.play_media`. Browsing is routed to the source
  of the selected player.

## [0.7.0] - 2026-06-25

### Added
- **LMS grouping** (sync/ungroup) via `media_player.join`/`unjoin`, integrated into the
  existing grouping dialog.

## [0.6.0] - 2026-06-25

### Added
- **LMS / squeezebox players over the Home Assistant connection** (`ha_players`): player list,
  now playing, transport, volume, power, shuffle/repeat — mapped into the same UI as MA players.
- Internal backend registry that merges Music Assistant and LMS sources behind one interface and
  routes commands by player namespace.

## [0.5.0] - 2026-06-24

### Changed
- Internal refactor: introduced a backend abstraction so the card can speak to multiple sources
  through one stable interface (groundwork for LMS support). No user-facing behaviour change.

## [0.2.0 – 0.4.1] - prior to 2026-06-24

Maturation of the Music Assistant card (not individually released on GitHub):

### Added
- Graphical configuration editor (`ha-form`) with auto-populated player dropdown.
- Browse with grid/list layouts, provider logos, and hover actions (play / play next / add).
- Player grouping dialog, queue drag-reorder and remove, per-player power.
- Robust reconnect handling and image-proxy URL building.
- Unit tests (Vitest) and tooling (ESLint, Prettier).

## [0.1.0]

### Added
- Initial release: direct Music Assistant WebSocket connection with Now Playing, Queue and
  Browse.

[0.10.1]: https://github.com/x-ingo/ha-mass-card/releases/tag/v0.10.1
[0.10.0]: https://github.com/x-ingo/ha-mass-card/releases/tag/v0.10.0
[0.9.0]: https://github.com/x-ingo/ha-mass-card/releases/tag/v0.9.0
[0.8.0]: https://github.com/x-ingo/ha-mass-card/releases/tag/v0.8.0
[0.7.0]: https://github.com/x-ingo/ha-mass-card/releases/tag/v0.7.0
[0.6.0]: https://github.com/x-ingo/ha-mass-card/releases/tag/v0.6.0
[0.5.0]: https://github.com/x-ingo/ha-mass-card/releases/tag/v0.5.0
[0.1.0]: https://github.com/x-ingo/ha-mass-card/releases/tag/v0.1.0
