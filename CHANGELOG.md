# Changelog

All notable changes to this project are documented here.
The format is based on [Keep a Changelog](https://keepachangelog.com/),
and this project adheres to [Semantic Versioning](https://semver.org/).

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
