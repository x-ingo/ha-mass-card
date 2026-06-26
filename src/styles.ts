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

  /* ── Header ── */
  .header {
    display: flex;
    align-items: center;
    padding: 0 12px 0 6px;
    gap: 8px;
    border-bottom: 1px solid var(--divider);
    min-height: 42px;
    position: relative;
  }

  .player-area {
    flex: 1;
    min-width: 0;
    position: relative;
  }

  .player-btn {
    background: none;
    border: none;
    padding: 6px 8px;
    border-radius: 6px;
    cursor: default;
    display: flex;
    align-items: center;
    gap: 2px;
    max-width: 100%;
  }
  .player-btn.clickable {
    cursor: pointer;
  }
  .player-btn.clickable:hover {
    background: var(--hover);
  }

  .player-name {
    font-size: 13px;
    color: var(--text-sec);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .chevron-icon {
    --mdc-icon-size: 16px;
    color: var(--text-sec);
  }

  .player-menu {
    position: absolute;
    top: calc(100% + 2px);
    left: 0;
    background: var(--bg);
    border: 1px solid var(--divider);
    border-radius: 8px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.18);
    z-index: 100;
    min-width: 180px;
    overflow: hidden;
  }
  .player-menu-item {
    padding: 10px 16px;
    font-size: 13px;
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
    display: flex;
    align-items: center;
    gap: 4px;
    flex-shrink: 0;
  }
  .vol-icon {
    --mdc-icon-size: 18px;
    color: var(--text-sec);
  }
  .vol-area input[type="range"] {
    width: 80px;
    accent-color: var(--accent);
    cursor: pointer;
  }

  /* ── Tab content ── */
  .tab-content {
    flex: 1;
    overflow: hidden;
  }

  /* ── Playing view ── */
  .playing-view {
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 12px 16px;
    gap: 10px;
    box-sizing: border-box;
  }

  .cover-wrap {
    flex-shrink: 0;
  }
  .cover {
    width: 190px;
    height: 190px;
    border-radius: 8px;
    object-fit: cover;
    box-shadow: 0 6px 24px rgba(0, 0, 0, 0.3);
    display: block;
  }
  .cover-placeholder {
    width: 190px;
    height: 190px;
    border-radius: 8px;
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
    max-width: 300px;
    text-align: center;
  }
  .track-title {
    font-size: 15px;
    font-weight: 600;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--text);
  }

  .progress-wrap {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    max-width: 300px;
  }
  .time {
    font-size: 11px;
    color: var(--text-sec);
    flex-shrink: 0;
    min-width: 30px;
  }
  .time-r {
    text-align: right;
  }
  .progress-bar {
    flex: 1;
    height: 4px;
    border-radius: 2px;
    background: var(--divider);
    cursor: pointer;
    overflow: visible;
    position: relative;
  }
  .progress-bar:hover {
    height: 6px;
    margin-block: -1px;
  }
  .progress-fill {
    height: 100%;
    background: var(--accent);
    border-radius: 2px;
    transition: width 0.5s linear;
  }

  /* Transport — flat icon buttons like LMS Material np-std-button */
  .transport {
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .icon-btn {
    background: none;
    border: none;
    cursor: pointer;
    padding: 6px;
    border-radius: 50%;
    color: var(--text);
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background 0.15s;
  }
  .icon-btn:hover {
    background: var(--hover);
  }

  .skip-btn ha-icon {
    --mdc-icon-size: 36px;
  }
  .play-btn ha-icon {
    --mdc-icon-size: 52px;
  }
  .side-btn ha-icon {
    --mdc-icon-size: 22px;
  }

  .side-btn {
    margin: 0 4px;
  }
  .side-btn.active {
    color: var(--accent);
  }
  .side-btn.dimmed {
    opacity: 0.4;
  }

  /* ── Queue view ── */
  .queue-view {
    height: 100%;
    overflow-y: auto;
    padding: 2px 0;
  }
  .q-item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 7px 14px;
    cursor: pointer;
    font-size: 13px;
    color: var(--text);
  }
  .q-item:hover {
    background: var(--hover);
  }
  .q-item.current {
    background: color-mix(in srgb, var(--accent) 10%, transparent);
    font-weight: 600;
  }
  .q-item.past {
    opacity: 0.38;
  }
  .q-num {
    width: 24px;
    text-align: right;
    font-size: 11px;
    color: var(--text-sec);
    flex-shrink: 0;
  }
  .q-play-icn {
    --mdc-icon-size: 14px;
    color: var(--accent);
    flex-shrink: 0;
    width: 24px;
  }
  .q-name {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .q-dur {
    font-size: 11px;
    color: var(--text-sec);
    flex-shrink: 0;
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
    gap: 4px;
    padding: 4px 8px;
    border-bottom: 1px solid var(--divider);
    min-height: 40px;
    flex-shrink: 0;
  }
  .back-btn ha-icon {
    --mdc-icon-size: 20px;
  }
  .browse-title {
    font-size: 13px;
    font-weight: 500;
    color: var(--text-sec);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .browse-list {
    flex: 1;
    overflow-y: auto;
  }
  .browse-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 7px 14px;
    cursor: pointer;
    font-size: 13px;
    color: var(--text);
  }
  .browse-item:hover {
    background: var(--hover);
  }
  .browse-item-art {
    width: 40px;
    height: 40px;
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
    --mdc-icon-size: 22px;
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
    font-size: 11px;
    color: var(--text-sec);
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
    bottom: 60px;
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

  /* ── Tab bar — LMS Material style ── */
  .tab-bar {
    display: flex;
    border-top: 1px solid var(--divider);
    background: var(--bg);
    flex-shrink: 0;
  }
  .tab-btn {
    flex: 1;
    background: none;
    border: none;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 6px 4px 8px;
    gap: 2px;
    position: relative;
    color: var(--text-sec);
    transition: color 0.15s;
    overflow: hidden;
  }
  .tab-btn.active-nav {
    color: var(--accent);
  }
  .tab-btn.inactive-nav {
    opacity: 0.5;
  }
  .tab-btn.inactive-nav:hover {
    opacity: 0.8;
    color: var(--text);
  }
  .tab-btn ha-icon {
    --mdc-icon-size: 22px;
  }
  .tab-btn span {
    font-size: 10px;
    font-weight: 500;
    letter-spacing: 0.3px;
    text-transform: uppercase;
  }

  /* Pill indicator above active tab (LMS-Material style) */
  .pill {
    position: absolute;
    top: 0;
    left: 28%;
    right: 28%;
    height: 3px;
    border-radius: 0 0 3px 3px;
    background: var(--accent);
  }

  /* ── Header: dimmed name + sync icon ── */
  .player-name.dimmed {
    opacity: 0.45;
  }
  .link-icon {
    --mdc-icon-size: 16px;
    color: var(--accent);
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

  /* ── Track artist line ── */
  .track-artist {
    font-size: 12px;
    color: var(--text-sec);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    margin-top: 2px;
  }

  /* ── Queue: remove button + drag ── */
  .q-item {
    position: relative;
  }
  .q-item[draggable="true"] {
    cursor: grab;
  }
  .q-item.drag-over {
    box-shadow: inset 0 2px 0 var(--accent);
  }
  .q-remove {
    background: none;
    border: none;
    cursor: pointer;
    padding: 3px;
    border-radius: 50%;
    color: var(--text-sec);
    display: flex;
    align-items: center;
    flex-shrink: 0;
    opacity: 0;
    transition: opacity 0.12s;
  }
  .q-item:hover .q-remove {
    opacity: 1;
  }
  .q-remove:hover {
    color: var(--error-color, #f44336);
    background: var(--hover);
  }
  .q-remove ha-icon {
    --mdc-icon-size: 16px;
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
    color: var(--text);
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
    grid-template-columns: repeat(auto-fill, minmax(96px, 1fr));
    gap: 12px;
    padding: 12px;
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
    border-radius: 8px;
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
    margin-top: 6px;
    font-size: 12px;
    color: var(--text);
    text-align: center;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .grid-sub {
    font-size: 10px;
    color: var(--text-sec);
    text-align: center;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .grid-actions {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 2px;
    background: rgba(0, 0, 0, 0.45);
    opacity: 0;
    transition: opacity 0.12s;
  }
  .grid-tile:hover .grid-actions {
    opacity: 1;
  }
  .grid-actions .bact {
    color: #fff;
  }
  .grid-actions .bact:hover {
    background: rgba(255, 255, 255, 0.18);
  }
`;
