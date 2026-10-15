import { css } from "lit";

export const cardStyles = css`
  :host {
    display: block;
    --accent: var(--primary-color, #03a9f4);
    --text: var(--primary-text-color, #212121);
    --text-sec: var(--secondary-text-color, #727272);
    --bg: var(--card-background-color, #fff);
    --divider: var(--divider-color, rgba(0, 0, 0, 0.12));
    --hover: var(--secondary-background-color, rgba(0, 0, 0, 0.04));
    --on-accent: var(--text-primary-color, #fff);
    --line: color-mix(in srgb, var(--text) 10%, transparent);
  }

  ha-card {
    display: flex;
    flex-direction: column;
    overflow: hidden;
    /* Höhe konfigurierbar (A2), Default 500 px. */
    height: var(--mass-card-height, 500px);
    position: relative;
  }

  .msg {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    color: var(--text-sec);
    font-size: 14px;
  }
  .msg.error {
    color: var(--error-color, #f44336);
  }

  /* Reconnect-Banner (B3): Inhalt bleibt sichtbar, leicht gedimmt */
  .reconnect-bar {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 4px 8px;
    font-size: 12px;
    color: #fff;
    background: var(--warning-color, #ff9800);
    flex-shrink: 0;
  }
  .reconnect-bar ha-icon {
    --mdc-icon-size: 16px;
  }
  ha-card.reconnecting .tab-content {
    opacity: 0.6;
    transition: opacity 0.2s;
  }

  /* ── Header (Lyrion-Material-Toolbar, 48 px, Akzentfarbe) ── */
  .header {
    display: flex;
    align-items: center;
    padding: 0 8px 0 6px;
    gap: 4px;
    height: 48px;
    flex-shrink: 0;
    position: relative;
    z-index: 5;
    background: var(--accent);
    color: var(--on-accent);
  }
  ha-card.tab-playing .header {
    background: transparent;
    color: var(--text);
  }

  .player-area {
    flex: 1;
    min-width: 0;
    position: relative;
  }
  .player-btn {
    background: none;
    border: none;
    color: inherit;
    padding: 0 8px 0 4px;
    height: 44px;
    border-radius: 6px;
    cursor: default;
    display: flex;
    align-items: center;
    gap: 10px;
    max-width: 100%;
  }
  .player-btn.clickable {
    cursor: pointer;
  }
  .menu-icon {
    --mdc-icon-size: 24px;
    flex-shrink: 0;
    margin: 0 4px;
  }
  .player-name {
    font-size: 17px;
    font-weight: 500;
    color: inherit;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .player-menu {
    position: absolute;
    top: calc(100% + 2px);
    left: 0;
    background: var(--bg);
    color: var(--text);
    border: 1px solid var(--divider);
    border-radius: 8px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.18);
    z-index: 100;
    min-width: 220px;
    overflow: hidden;
  }
  .player-menu-item {
    padding: 10px 16px;
    font-size: 14px;
    cursor: pointer;
    color: var(--text);
  }
  .player-menu-item:hover {
    background: var(--hover);
  }
  .player-menu-item.active {
    color: var(--accent);
    font-weight: 600;
  }

  .vol-area {
    position: relative;
    flex-shrink: 0;
  }
  .hdr-btn {
    background: none;
    border: none;
    color: inherit;
    cursor: pointer;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    padding: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }
  .hdr-btn ha-icon {
    --mdc-icon-size: 24px;
  }
  .vol-btn {
    gap: 0;
  }
  .vol-pct {
    font-size: 9px;
    line-height: 9px;
    opacity: 0.8;
  }
  .hdr-play {
    background: var(--on-accent);
    color: var(--accent);
    width: 30px;
    height: 30px;
    margin-left: 4px;
  }
  .hdr-play ha-icon {
    --mdc-icon-size: 20px;
  }
  .vol-pop {
    position: absolute;
    top: calc(100% + 4px);
    right: -4px;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 14px;
    width: 220px;
    box-sizing: border-box;
    background: var(--bg);
    color: var(--text);
    border: 1px solid var(--divider);
    border-radius: 8px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.18);
    z-index: 100;
  }
  .vol-pop ha-icon {
    --mdc-icon-size: 22px;
  }
  .vol-step {
    flex-shrink: 0;
    padding: 6px;
    color: var(--text);
  }
  .vol-pop input[type="range"] {
    flex: 1;
    min-width: 0;
    accent-color: var(--accent);
    cursor: pointer;
  }

  /* ── Tab content ── */
  .tab-content {
    flex: 1;
    min-height: 0;
    overflow: hidden;
    position: relative;
  }

  /* ── Playing view (Lyrion Material np-page) ── */
  .np-bgnd {
    position: absolute;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
    z-index: 0;
  }
  .np-bgnd-cover {
    position: absolute;
    inset: -40px;
    background-size: cover;
    background-position: center;
    filter: blur(28px) saturate(1.2);
    opacity: 0.5;
  }
  ha-card.tab-playing .tab-content,
  ha-card.tab-playing .tab-bar {
    position: relative;
    z-index: 1;
  }
  /* Header mit Popovers (Player-Menü, Lautstärke) muss über dem Inhalt liegen. */
  ha-card.tab-playing .header {
    z-index: 10;
  }
  .playing-view {
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 4px 16px 0;
    gap: 6px;
    box-sizing: border-box;
  }
  .cover-area {
    flex: 1 1 0;
    min-height: 0;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .cover {
    max-width: 100%;
    max-height: 100%;
    aspect-ratio: 1 / 1;
    height: 100%;
    width: auto;
    border-radius: 14px;
    object-fit: cover;
    box-shadow:
      0 0 0 3px color-mix(in srgb, var(--bg) 85%, transparent),
      0 4px 18px rgba(0, 0, 0, 0.25);
    display: block;
  }
  .cover-placeholder {
    background: var(--hover);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .cover-placeholder ha-icon {
    --mdc-icon-size: 80px;
    color: var(--text-sec);
  }

  .track-info {
    width: 100%;
    text-align: center;
    flex-shrink: 0;
    min-width: 0;
  }
  .track-title {
    font-size: 22px;
    font-weight: 500;
    line-height: 28px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--text);
  }
  .track-sub {
    font-size: 15px;
    line-height: 22px;
    color: color-mix(in srgb, var(--text) 75%, transparent);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .track-sub .pre {
    font-size: 12px;
    opacity: 0.8;
  }

  .np-pos {
    font-size: 12px;
    line-height: 14px;
    min-height: 14px;
    color: var(--text);
    flex-shrink: 0;
  }
  .progress-wrap {
    display: flex;
    align-items: center;
    gap: 8px;
    width: calc(100% + 16px);
    flex-shrink: 0;
  }
  .time {
    font-size: 13px;
    color: var(--text);
    flex-shrink: 0;
    min-width: 28px;
  }
  .time-r {
    text-align: right;
  }
  .progress-bar {
    flex: 1;
    height: 3px;
    border-radius: 2px;
    background: color-mix(in srgb, var(--accent) 25%, transparent);
    cursor: pointer;
    position: relative;
  }
  .progress-bar::before {
    /* größere Trefferfläche für Touch */
    content: "";
    position: absolute;
    inset: -12px 0;
  }
  .progress-fill {
    height: 100%;
    background: var(--accent);
    border-radius: 2px;
    transition: width 0.5s linear;
  }

  /* Transport — flache Icon-Buttons, großer runder Play/Pause (np-std-button) */
  .transport {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: 0 8px 6px;
    box-sizing: border-box;
    flex-shrink: 0;
  }
  .icon-btn {
    background: none;
    border: none;
    cursor: pointer;
    padding: 6px;
    border-radius: 50%;
    color: inherit;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background 0.15s;
  }
  .icon-btn:hover {
    background: var(--hover);
  }
  .skip-btn ha-icon {
    --mdc-icon-size: 32px;
  }
  .side-btn ha-icon {
    --mdc-icon-size: 24px;
  }
  .play-btn {
    background: var(--text);
    color: var(--bg);
    width: 44px;
    height: 44px;
    padding: 0;
  }
  .play-btn:hover {
    background: color-mix(in srgb, var(--text) 85%, transparent);
  }
  .play-btn ha-icon {
    --mdc-icon-size: 30px;
  }
  .side-btn.dimmed {
    opacity: 0.4;
  }

  /* ── Queue view (Lyrion Material: 70-px-Zeilen mit Cover) ── */
  .queue-view {
    height: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .sub-toolbar {
    display: flex;
    align-items: center;
    gap: 2px;
    min-height: 48px;
    padding: 0 8px 0 10px;
    border-bottom: 1px solid var(--line);
    flex-shrink: 0;
    font-size: 14px;
    color: var(--text);
  }
  .sub-info {
    line-height: 18px;
  }
  .sub-info-2 {
    font-size: 13px;
    opacity: 0.75;
  }
  .sub-toolbar .icon-btn.off {
    opacity: 0.45;
  }
  .queue-list {
    flex: 1;
    overflow-y: auto;
  }
  .q-item {
    display: flex;
    align-items: center;
    gap: 6px;
    height: 70px;
    box-sizing: border-box;
    padding: 0 6px 0 10px;
    cursor: pointer;
    color: var(--text);
    border-bottom: 1px solid var(--line);
    position: relative;
  }
  .q-item:hover {
    background: var(--hover);
  }
  .q-item.current {
    background: color-mix(in srgb, var(--accent) 18%, transparent);
  }
  .q-item.current .q-name {
    font-weight: 700;
  }
  .q-item[draggable="true"] {
    cursor: grab;
  }
  .q-item.drag-over {
    box-shadow: inset 0 2px 0 var(--accent);
  }
  .q-art {
    position: relative;
    width: 56px;
    height: 56px;
    flex-shrink: 0;
    border-radius: 4px;
    background: var(--hover);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .q-art img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 4px;
  }
  .q-art > ha-icon:not(.q-play-icn) {
    --mdc-icon-size: 28px;
    color: var(--text-sec);
  }
  .q-play-icn {
    --mdc-icon-size: 20px;
    position: absolute;
    top: 2px;
    right: 2px;
    color: var(--accent);
    background: var(--bg);
    border-radius: 50%;
  }
  .q-info {
    flex: 1;
    min-width: 0;
    line-height: 19px;
  }
  .q-name {
    font-size: 15px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .q-sub {
    font-size: 13px;
    opacity: 0.7;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .q-dur {
    font-size: 13px;
    flex-shrink: 0;
  }
  .q-remove,
  .q-remove-ph {
    width: 28px;
    height: 28px;
    flex-shrink: 0;
  }
  .q-remove {
    background: none;
    border: none;
    cursor: pointer;
    padding: 0;
    border-radius: 50%;
    color: var(--text-sec);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .q-remove:hover {
    color: var(--error-color, #f44336);
    background: var(--hover);
  }
  .q-remove ha-icon {
    --mdc-icon-size: 18px;
  }

  /* ── Browse ── */
  .browse-view {
    height: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .browse-header {
    display: flex;
    align-items: center;
    gap: 2px;
    padding: 0 8px 0 10px;
    border-bottom: 1px solid var(--line);
    min-height: 48px;
    flex-shrink: 0;
  }
  .back-btn ha-icon {
    --mdc-icon-size: 24px;
  }
  .browse-title {
    font-size: 22px;
    font-weight: 700;
    color: var(--text);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    padding: 0 4px;
  }
  .browse-list {
    flex: 1;
    overflow-y: auto;
  }
  .browse-item {
    display: flex;
    align-items: center;
    gap: 6px;
    height: 70px;
    box-sizing: border-box;
    padding: 0 6px 0 10px;
    cursor: pointer;
    font-size: 15px;
    color: var(--text);
    border-bottom: 1px solid var(--line);
  }
  .browse-item:hover {
    background: var(--hover);
  }
  .browse-item-art {
    width: 56px;
    height: 56px;
    border-radius: 4px;
    background: var(--hover);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    overflow: hidden;
  }
  .browse-item-art img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .browse-item-art ha-icon {
    --mdc-icon-size: 28px;
    color: var(--text-sec);
  }
  .browse-item-info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 1px;
  }
  .browse-item-name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .browse-item-sub {
    font-size: 13px;
    opacity: 0.7;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .browse-chevron {
    --mdc-icon-size: 18px;
    color: var(--text-sec);
    flex-shrink: 0;
  }

  /* ── Hover-Aktions-Buttons (LMS-Material-Style) ── */
  .item-more {
    color: var(--text-sec);
    flex-shrink: 0;
  }
  .item-more ha-icon {
    --mdc-icon-size: 22px;
  }
  .browse-item-actions {
    display: flex;
    align-items: center;
    gap: 0;
    flex-shrink: 0;
    opacity: 0;
    transition: opacity 0.12s;
  }
  .browse-item:hover .browse-item-actions {
    opacity: 1;
  }
  .bact {
    background: none;
    border: none;
    cursor: pointer;
    padding: 5px;
    border-radius: 50%;
    color: var(--text-sec);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .bact:hover:not(:disabled) {
    color: var(--text);
    background: rgba(0, 0, 0, 0.06);
  }
  .bact:disabled {
    opacity: 0.4;
    cursor: default;
  }
  .bact ha-icon {
    --mdc-icon-size: 20px;
  }
  /* F4: Container-Aktionen im Browse-Header — größere Trefferfläche (WCAG 2.5.8), Icon unverändert. */
  .browse-header .bact {
    min-width: 40px;
    min-height: 40px;
  }
  .browse-header-divider {
    width: 1px;
    align-self: stretch;
    margin: 6px 4px;
    background: var(--divider);
  }
  .search-icon {
    --mdc-icon-size: 20px;
    color: var(--text-sec);
    flex-shrink: 0;
  }
  .search-input {
    flex: 1;
    min-width: 0;
    border: none;
    outline: none;
    background: transparent;
    color: var(--text);
    font-size: 14px;
    padding: 4px 2px;
  }
  .search-input::placeholder {
    color: var(--text-sec);
  }

  /* ── Toast ── */
  .toast {
    position: absolute;
    bottom: 70px;
    left: 50%;
    transform: translateX(-50%);
    background: rgba(0, 0, 0, 0.82);
    color: #fff;
    font-size: 13px;
    padding: 8px 18px;
    border-radius: 20px;
    white-space: nowrap;
    z-index: 60;
    pointer-events: none;
    animation: toast-in 0.15s ease;
  }
  @keyframes toast-in {
    from {
      opacity: 0;
      transform: translateX(-50%) translateY(6px);
    }
    to {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }
  }

  /* ── Mini-Player (Fortschrittslinie + Titel • Künstler) ── */
  .mini-player {
    flex-shrink: 0;
    cursor: pointer;
    background: color-mix(in srgb, var(--text) 6%, var(--bg));
    color: var(--text);
  }
  .mini-progress {
    height: 3px;
    background: color-mix(in srgb, var(--accent) 25%, transparent);
  }
  .mini-fill {
    height: 100%;
    background: var(--accent);
    transition: width 0.5s linear;
  }
  .mini-text {
    font-size: 13px;
    line-height: 20px;
    text-align: center;
    padding: 0 12px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    opacity: 0.8;
  }

  /* ── Bottom-Navigation (52 px, Akzentfarbe, aktiver Tab als Pille) ── */
  .tab-bar {
    display: flex;
    height: 52px;
    background: var(--accent);
    color: var(--on-accent);
    flex-shrink: 0;
  }
  ha-card.tab-playing .tab-bar {
    background: transparent;
    color: var(--text);
  }
  .tab-btn {
    flex: 1;
    background: none;
    border: none;
    color: inherit;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 0 4px;
    gap: 1px;
    min-width: 0;
  }
  .tab-btn.inactive-nav {
    opacity: 0.6;
  }
  .tab-btn.inactive-nav:hover {
    opacity: 0.85;
  }
  .pill {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 56px;
    height: 24px;
    border-radius: 12px;
    transition: background 0.15s;
  }
  .pill ha-icon {
    --mdc-icon-size: 20px;
  }
  .tab-btn.active-nav .pill {
    background: color-mix(in srgb, currentColor 22%, transparent);
  }
  .tab-label {
    font-size: 12px;
    line-height: 16px;
    font-weight: 500;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .tab-btn.active-nav .tab-label {
    font-weight: 700;
  }

  /* ── Header: dimmed name + sync icon ── */
  .player-name.dimmed {
    opacity: 0.45;
  }
  .link-icon {
    --mdc-icon-size: 16px;
    color: inherit;
    margin-left: 2px;
    cursor: pointer;
  }

  /* ── Player menu: rich rows ── */
  .pm-subheader {
    padding: 8px 16px 2px;
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.4px;
    text-transform: uppercase;
    color: var(--text-sec);
  }
  .player-menu-item {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .pm-badge {
    width: 16px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
  }
  .pm-badge ha-icon {
    --mdc-icon-size: 14px;
    color: var(--accent);
  }
  .pm-name {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .pm-name.dimmed {
    opacity: 0.45;
  }
  .pm-power {
    background: none;
    border: none;
    cursor: pointer;
    padding: 4px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .pm-power ha-icon {
    --mdc-icon-size: 18px;
  }
  .pm-power.on {
    color: var(--accent);
  }
  .pm-power.off {
    color: var(--text-sec);
    opacity: 0.5;
  }
  .pm-power:hover {
    background: var(--hover);
  }
  .pm-divider {
    height: 1px;
    background: var(--divider);
    margin: 4px 0;
  }
  .pm-action {
    color: var(--accent);
  }
  .pm-action-icon {
    --mdc-icon-size: 18px;
    color: var(--accent);
    flex-shrink: 0;
  }
  .pm-action-icon.dimmed {
    opacity: 0.5;
  }

  /* ── Dialog (Gruppieren) ── */
  .dialog-backdrop {
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.4);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 200;
    padding: 16px;
  }
  .dialog {
    background: var(--bg);
    border-radius: 12px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
    width: 100%;
    max-width: 340px;
    display: flex;
    flex-direction: column;
    max-height: 100%;
    overflow: hidden;
  }
  .dialog-title {
    padding: 16px 16px 8px;
    font-size: 15px;
    font-weight: 600;
    color: var(--text);
  }
  .dialog-body {
    overflow-y: auto;
    padding: 4px 0;
  }
  .grp-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 16px;
    cursor: pointer;
    color: var(--text);
    font-size: 14px;
  }
  .grp-item:hover {
    background: var(--hover);
  }
  .grp-check {
    --mdc-icon-size: 22px;
    color: var(--text-sec);
    flex-shrink: 0;
  }
  .grp-check.checked {
    color: var(--accent);
  }
  .grp-name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .dialog-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 12px 12px;
  }
  .grp-count {
    font-size: 12px;
    color: var(--text-sec);
  }
  .dialog-actions .spacer {
    flex: 1;
  }
  .dialog-btn {
    background: none;
    border: none;
    cursor: pointer;
    padding: 8px 14px;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 600;
    color: var(--text-sec);
    text-transform: uppercase;
    letter-spacing: 0.3px;
  }
  .dialog-btn:hover {
    background: var(--hover);
  }
  .dialog-btn.primary {
    color: var(--accent);
  }

  /* ── Inline-SVG-Logos (Provider/Player), monochrom in Textfarbe ── */
  .vis-svg {
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .vis-svg svg {
    width: 100%;
    height: 100%;
  }
  /* CSS-fill schlägt SVG-Präsentationsattribut → monochrome Tönung.
       Alle Shape-Elemente abdecken (nicht nur <path>), sonst bleiben Logos blass. */
  .vis-svg svg,
  .vis-svg svg path,
  .vis-svg svg circle,
  .vis-svg svg rect,
  .vis-svg svg polygon,
  .vis-svg svg ellipse,
  .vis-svg svg g {
    fill: currentColor;
  }

  /* Player-Typ-Icon vor dem Namen (#1) */
  .pm-type {
    flex-shrink: 0;
    width: 20px;
    height: 20px;
    color: var(--text);
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  ha-icon.pm-type {
    --mdc-icon-size: 18px;
  }
  img.pm-type {
    width: 18px;
    height: 18px;
    object-fit: contain;
    border-radius: 3px;
  }
  .pm-type.vis-svg svg {
    width: 18px;
    height: 18px;
  }

  .hdr-type {
    flex-shrink: 0;
    width: 18px;
    height: 18px;
    color: inherit;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-right: 3px;
  }
  ha-icon.hdr-type {
    --mdc-icon-size: 16px;
  }
  img.hdr-type {
    width: 16px;
    height: 16px;
    object-fit: contain;
  }
  .hdr-type.vis-svg svg {
    width: 16px;
    height: 16px;
  }

  /* Browse-Listen-Art (Provider-Logo / Cover / mdi) */
  img.browse-art-vis {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  ha-icon.browse-art-vis {
    --mdc-icon-size: 22px;
    color: var(--text-sec);
  }
  .browse-art-vis.vis-svg {
    width: 62%;
    height: 62%;
    color: var(--text);
  }

  /* ── Browse-Header: Layout-Toggle ── */
  .browse-spacer {
    flex: 1;
  }
  .layout-btn ha-icon {
    --mdc-icon-size: 20px;
  }

  /* ── Browse-Grid (#2) ── */
  .browse-grid {
    flex: 1;
    overflow-y: auto;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(104px, 1fr));
    gap: 6px 8px;
    padding: 6px 8px;
    align-content: start;
  }
  .grid-tile {
    cursor: pointer;
    min-width: 0;
  }
  .grid-art {
    position: relative;
    width: 100%;
    aspect-ratio: 1 / 1;
    border-radius: 4px;
    overflow: hidden;
    background: var(--hover);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  img.grid-art-vis {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  ha-icon.grid-art-vis {
    --mdc-icon-size: 40px;
    color: var(--text-sec);
  }
  .grid-art-vis.vis-svg {
    width: 56%;
    height: 56%;
    color: var(--text);
  }
  .grid-name {
    margin-top: 4px;
    font-size: 14px;
    color: var(--text);
    text-align: center;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .grid-sub {
    font-size: 12px;
    opacity: 0.7;
    text-align: center;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .grid-more {
    position: absolute;
    right: 4px;
    bottom: 4px;
    width: 28px;
    height: 28px;
    padding: 0;
    border: none;
    border-radius: 50%;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    background: rgba(0, 0, 0, 0.5);
  }
  .grid-more ha-icon {
    --mdc-icon-size: 20px;
  }
`;
