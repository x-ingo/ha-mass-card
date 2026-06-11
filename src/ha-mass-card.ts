import { LitElement, html, css, nothing, type PropertyValues } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { MassClient } from "./mass/client.js";
import type { BrowseItem, CardConfig, Player, PlayerQueue, QueueItem } from "./mass/types.js";

type Tab = "playing" | "queue" | "browse";

@customElement("ha-mass-card")
export class HaMassCard extends LitElement {
  @property({ attribute: false }) hass?: unknown;
  @property({ attribute: false }) config?: CardConfig;

  @state() private _connected = false;
  @state() private _error: string | null = null;
  @state() private _players: Player[] = [];
  @state() private _queues: PlayerQueue[] = [];
  @state() private _queueItems: QueueItem[] = [];
  @state() private _selectedQueueId: string | null = null;
  @state() private _elapsed = 0;
  @state() private _tab: Tab = "playing";
  @state() private _playerMenuOpen = false;
  @state() private _browseItems: BrowseItem[] = [];
  @state() private _browseLoading = false;
  @state() private _browseStack: { path: string | undefined; name: string }[] = [];
  @state() private _browseError: string | null = null;
  @state() private _toast: string | null = null;

  private _client: MassClient | null = null;
  private _unsubEvents?: () => void;
  private _progressTimer?: ReturnType<typeof setInterval>;
  private _toastTimer?: ReturnType<typeof setTimeout>;
  private _lastElapsedUpdated = 0;
  private _playbackSpeed = 1;
  private _browseCache = new Map<string, BrowseItem[]>();
  private _browseGeneration = 0;

  // --- HA Lovelace Card API ---

  setConfig(config: CardConfig): void {
    this.config = config;
  }

  static getStubConfig(): Partial<CardConfig> {
    return { url: "ws://192.168.2.102:8095/ws" };
  }

  // --- Lifecycle ---

  connectedCallback(): void {
    super.connectedCallback();
    this._initClient();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this._cleanup();
  }

  protected updated(changed: PropertyValues): void {
    if (changed.has("config")) {
      const prev = changed.get("config") as CardConfig | undefined;
      if (prev?.url !== this.config?.url || prev?.token !== this.config?.token) {
        this._cleanup();
        this._initClient();
      }
    }
  }

  // --- Client init ---

  private async _initClient(): Promise<void> {
    const url = this.config?.url;
    if (!url) return;

    this._error = null;
    const client = new MassClient(url, this.config?.token);
    this._client = client;

    client.onStateChange = () => {
      if (this._client !== client) return;
      this._connected = client.connected;
      this._error = null;
      if (client.connected) this._loadData(client);
      this.requestUpdate();
    };

    this._unsubEvents = client.onEvent((event) => {
      if (this._client !== client) return;
      const ev = event.event;
      if (ev === "queue_updated" || ev === "queue_added") this._refreshQueues();
      if (ev === "queue_items_updated" && event.object_id === this._selectedQueueId)
        this._refreshQueueItems(event.object_id);
      if (ev === "queue_time_updated" && event.object_id === this._selectedQueueId) {
        const data = event.data as { elapsed_time: number };
        this._elapsed = data.elapsed_time;
        this._lastElapsedUpdated = Date.now();
      }
      if (ev === "player_updated" || ev === "player_added") this._refreshPlayers();
    });

    try {
      await client.connect();
    } catch (err) {
      if (this._client === client) this._error = String(err);
    }
  }

  private async _loadData(client: MassClient): Promise<void> {
    if (this._client !== client) return;
    await this._refreshPlayers();
    await this._refreshQueues();
    if (!this._selectedQueueId) {
      const preferred = this.config?.player_id;
      const active = this._queues.find((q) => q.active && q.state !== "idle");
      this._selectedQueueId = preferred ?? (active ?? this._queues[0])?.queue_id ?? null;
    }
    if (this._selectedQueueId) await this._refreshQueueItems(this._selectedQueueId);
    this._startProgressTimer();
  }

  private _cleanup(): void {
    this._unsubEvents?.();
    this._unsubEvents = undefined;
    const client = this._client;
    this._client = null;
    client?.disconnect();
    clearInterval(this._progressTimer);
    this._progressTimer = undefined;
    clearTimeout(this._toastTimer);
  }

  private async _refreshPlayers(): Promise<void> {
    if (!this._client) return;
    this._players = await this._client.getPlayers();
  }

  private async _refreshQueues(): Promise<void> {
    if (!this._client) return;
    this._queues = await this._client.getQueues();
    const q = this._currentQueue;
    if (q) {
      this._elapsed = q.elapsed_time;
      this._lastElapsedUpdated = Date.now();
      this._playbackSpeed = q.playback_speed ?? 1;
    }
  }

  private async _refreshQueueItems(queue_id: string): Promise<void> {
    if (!this._client) return;
    this._queueItems = await this._client.getQueueItems(queue_id);
  }

  private _startProgressTimer(): void {
    clearInterval(this._progressTimer);
    this._progressTimer = setInterval(() => {
      const q = this._currentQueue;
      if (q?.state === "playing") {
        const dt = (Date.now() - this._lastElapsedUpdated) / 1000;
        this._elapsed = (q.elapsed_time ?? 0) + dt * this._playbackSpeed;
      }
    }, 500);
  }

  private get _currentQueue(): PlayerQueue | null {
    return this._queues.find((q) => q.queue_id === this._selectedQueueId) ?? null;
  }

  private get _currentPlayer(): Player | null {
    return this._players.find((p) => p.player_id === this._selectedQueueId) ?? null;
  }

  // --- Actions ---

  private _cmd(fn: () => Promise<void>) {
    fn().then(() => this._refreshQueues());
  }

  private _onPlayPause() {
    if (this._client && this._selectedQueueId)
      this._cmd(() => this._client!.playPause(this._selectedQueueId!));
  }
  private _onNext() {
    if (this._client && this._selectedQueueId)
      this._cmd(() => this._client!.next(this._selectedQueueId!));
  }
  private _onPrevious() {
    if (this._client && this._selectedQueueId)
      this._cmd(() => this._client!.previous(this._selectedQueueId!));
  }
  private _onShuffle() {
    const q = this._currentQueue;
    if (this._client && q)
      this._client
        .sendCommand("player_queues/shuffle", {
          queue_id: q.queue_id,
          shuffle_enabled: !q.shuffle_enabled,
        })
        .then(() => this._refreshQueues());
  }
  private _onRepeat() {
    const q = this._currentQueue;
    if (!this._client || !q) return;
    const next = { off: "one", one: "all", all: "off" }[q.repeat_mode] ?? "off";
    this._client
      .sendCommand("player_queues/repeat", { queue_id: q.queue_id, repeat_mode: next })
      .then(() => this._refreshQueues());
  }

  private _onVolumeChange(e: Event) {
    const vol = Number((e.target as HTMLInputElement).value);
    const player = this._currentPlayer;
    if (this._client && player) this._client.setVolume(player.player_id, vol);
  }

  private async _onSelectPlayer(queueId: string) {
    this._selectedQueueId = queueId;
    this._playerMenuOpen = false;
    await this._refreshQueues();
    await this._refreshQueueItems(queueId);
  }

  private _onQueueItemClick(index: number) {
    if (this._client && this._selectedQueueId)
      this._client
        .sendCommand("player_queues/play_index", { queue_id: this._selectedQueueId, index })
        .then(() => this._refreshQueues());
  }

  private _onProgressClick(e: MouseEvent, duration: number) {
    if (!duration || !this._selectedQueueId || !this._client) return;
    const bar = e.currentTarget as HTMLElement;
    const pos = Math.round((e.offsetX / bar.clientWidth) * duration);
    this._client.seek(this._selectedQueueId, pos);
  }

  // --- Render ---

  protected render() {
    if (!this.config?.url)
      return html`<ha-card><div class="msg error">Keine URL konfiguriert.</div></ha-card>`;
    if (this._error)
      return html`<ha-card><div class="msg error">Verbindungsfehler: ${this._error}</div></ha-card>`;
    if (!this._connected)
      return html`<ha-card><div class="msg">Verbinde mit Music Assistant…</div></ha-card>`;

    return html`
      <ha-card>
        ${this._renderHeader()}
        <div class="tab-content">
          ${this._tab === "playing" ? this._renderPlaying() : nothing}
          ${this._tab === "queue" ? this._renderQueue() : nothing}
          ${this._tab === "browse" ? this._renderBrowse() : nothing}
        </div>
        ${this._renderTabBar()}
        ${this._toast ? html`<div class="toast">${this._toast}</div>` : nothing}
      </ha-card>
    `;
  }

  // --- Header ---

  private _renderHeader() {
    const queue = this._currentQueue;
    const player = this._currentPlayer;
    const name = queue?.display_name ?? "—";
    const vol = player?.volume_level ?? null;
    const hasMultiple = this._queues.length > 1;

    return html`
      <div class="header" @click=${(e: Event) => { if (e.target === e.currentTarget) this._playerMenuOpen = false; }}>
        <div class="player-area">
          <button
            class="player-btn ${hasMultiple ? "clickable" : ""}"
            ?disabled=${!hasMultiple}
            @click=${() => { if (hasMultiple) this._playerMenuOpen = !this._playerMenuOpen; }}
          >
            <span class="player-name">${name}</span>
            ${hasMultiple ? html`<ha-icon class="chevron-icon" icon="mdi:chevron-${this._playerMenuOpen ? "up" : "down"}"></ha-icon>` : nothing}
          </button>
          ${this._playerMenuOpen ? this._renderPlayerMenu() : nothing}
        </div>
        ${vol !== null
          ? html`
            <div class="vol-area">
              <ha-icon class="vol-icon" icon="mdi:volume-high"></ha-icon>
              <input type="range" min="0" max="100" .value=${String(vol)} @change=${this._onVolumeChange} />
            </div>`
          : nothing}
      </div>
    `;
  }

  private _renderPlayerMenu() {
    return html`
      <div class="player-menu">
        ${this._queues.map(
          (q) => html`
            <div
              class="player-menu-item ${q.queue_id === this._selectedQueueId ? "active" : ""}"
              @click=${() => this._onSelectPlayer(q.queue_id)}
            >${q.display_name}</div>
          `
        )}
      </div>
    `;
  }

  // --- Tab: Playing ---

  private _renderPlaying() {
    const queue = this._currentQueue;
    const item = queue?.current_item ?? null;
    const playing = queue?.state === "playing";
    const duration = item?.duration ?? 0;
    const progress = duration > 0 ? Math.min((this._elapsed / duration) * 100, 100) : 0;
    const imageUrl = item?.image ? this._resolveImageUrl(item.image.path) : null;
    const shuffle = queue?.shuffle_enabled ?? false;
    const repeat = queue?.repeat_mode ?? "off";

    return html`
      <div class="playing-view">
        <!-- Cover -->
        <div class="cover-wrap">
          ${imageUrl
            ? html`<img class="cover" src=${imageUrl} alt="" />`
            : html`<div class="cover-placeholder"><ha-icon icon="mdi:music-note"></ha-icon></div>`}
        </div>

        <!-- Track info -->
        <div class="track-info">
          <div class="track-title">${item?.name ?? "—"}</div>
        </div>

        <!-- Progress -->
        <div class="progress-wrap">
          <span class="time">${this._formatTime(this._elapsed)}</span>
          <div class="progress-bar" @click=${(e: MouseEvent) => this._onProgressClick(e, duration)}>
            <div class="progress-fill" style="width:${progress}%"></div>
          </div>
          <span class="time time-r">${duration ? this._formatTime(duration) : ""}</span>
        </div>

        <!-- Transport -->
        <div class="transport">
          <!-- Shuffle -->
          <button class="icon-btn side-btn ${shuffle ? "active" : "dimmed"}" @click=${this._onShuffle} title="Shuffle">
            <ha-icon icon="mdi:shuffle"></ha-icon>
          </button>

          <!-- Prev / Play-Pause / Next -->
          <button class="icon-btn skip-btn" @click=${this._onPrevious} title="Zurück">
            <ha-icon icon="mdi:skip-previous"></ha-icon>
          </button>
          <button class="icon-btn play-btn" @click=${this._onPlayPause} title=${playing ? "Pause" : "Play"}>
            <ha-icon icon=${playing ? "mdi:pause-circle" : "mdi:play-circle"}></ha-icon>
          </button>
          <button class="icon-btn skip-btn" @click=${this._onNext} title="Weiter">
            <ha-icon icon="mdi:skip-next"></ha-icon>
          </button>

          <!-- Repeat -->
          <button class="icon-btn side-btn ${repeat !== "off" ? "active" : "dimmed"}" @click=${this._onRepeat} title="Wiederholen">
            <ha-icon icon=${repeat === "one" ? "mdi:repeat-once" : "mdi:repeat"}></ha-icon>
          </button>
        </div>
      </div>
    `;
  }

  // --- Tab: Queue ---

  private _renderQueue() {
    const queue = this._currentQueue;
    const currentIdx = queue?.current_index ?? null;
    if (!this._queueItems.length)
      return html`<div class="msg">Warteschlange ist leer.</div>`;

    return html`
      <div class="queue-view">
        ${this._queueItems.map((item, idx) => {
          const isCurrent = currentIdx !== null && idx === currentIdx;
          const isPast = currentIdx !== null && idx < currentIdx;
          return html`
            <div
              class="q-item ${isCurrent ? "current" : ""} ${isPast ? "past" : ""}"
              @click=${() => this._onQueueItemClick(idx)}
            >
              ${isCurrent
                ? html`<ha-icon class="q-play-icn" icon="mdi:play"></ha-icon>`
                : html`<span class="q-num">${idx + 1}</span>`}
              <span class="q-name">${item.name}</span>
              <span class="q-dur">${item.duration ? this._formatTime(item.duration) : ""}</span>
            </div>
          `;
        })}
      </div>
    `;
  }

  // --- Tab: Browse ---

  private async _loadBrowse(path: string | undefined): Promise<void> {
    const key = path ?? "";

    // Cache-Hit → sofort anzeigen, kein Netzwerk
    const cached = this._browseCache.get(key);
    if (cached) {
      this._browseItems = cached;
      this._browseLoading = false;
      this._browseError = null;
      return;
    }

    if (!this._client) return;

    // Generation-Counter: veraltete Antworten werden verworfen
    const gen = ++this._browseGeneration;
    this._browseLoading = true;
    this._browseError = null;

    try {
      const items = await this._client.browse(path);
      if (this._browseGeneration !== gen) return;
      this._browseCache.set(key, items);
      this._browseItems = items;
    } catch (e) {
      if (this._browseGeneration !== gen) return;
      this._browseError = String(e);
    } finally {
      if (this._browseGeneration === gen) this._browseLoading = false;
    }
  }

  // Navigierbare Typen: Klick geht in den Inhalt rein
  private static readonly _NAV_TYPES = new Set([
    "folder", "album", "artist", "playlist", "podcast", "audiobook",
  ]);

  private async _onBrowseItem(item: BrowseItem) {
    const raw = item as unknown as Record<string, unknown>;
    const name = item.name || (raw["sort_name"] as string) || item.item_id || "—";

    if (item.media_type === "folder") {
      this._browseStack = [...this._browseStack, { path: item.path, name }];
      await this._loadBrowse(item.path);
      return;
    }

    // Album / Artist / Playlist / Podcast → in den Inhalt navigieren
    if (HaMassCard._NAV_TYPES.has(item.media_type) && item.uri) {
      this._browseStack = [...this._browseStack, { path: item.uri, name }];
      await this._loadBrowse(item.uri);
      return;
    }

    // Track / Radio → sofort abspielen
    if (item.uri) this._quickPlay(item, "play");
  }

  private _quickPlay(item: BrowseItem, option: "play" | "next" | "add") {
    if (!item.uri || !this._selectedQueueId || !this._client) return;
    this._client
      .playMedia(this._selectedQueueId, item.uri, option)
      .then(() => this._refreshQueues());

    if (option === "play") {
      this._tab = "playing";
    } else {
      this._showToast(
        option === "next" ? "Als Nächstes hinzugefügt" : "Zur Warteschlange hinzugefügt",
      );
    }
  }

  private _showToast(msg: string) {
    this._toast = msg;
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => { this._toast = null; }, 2500);
  }

  private async _onBrowseBack() {
    const stack = [...this._browseStack];
    stack.pop();
    this._browseStack = stack;
    const parent = stack[stack.length - 1];
    await this._loadBrowse(parent?.path);
  }

  private _renderBrowse() {
    const inRoot = this._browseStack.length === 0;
    const currentName = this._browseStack[this._browseStack.length - 1]?.name ?? "Browse";

    return html`
      <div class="browse-view">
        <!-- Breadcrumb / Back -->
        <div class="browse-header">
          ${!inRoot
            ? html`
              <button class="icon-btn back-btn" @click=${this._onBrowseBack}>
                <ha-icon icon="mdi:arrow-left"></ha-icon>
              </button>`
            : nothing}
          <span class="browse-title">${currentName}</span>
        </div>

        <!-- Body: Loading / Error / Items -->
        ${this._browseLoading
          ? html`<div class="msg">Lade…</div>`
          : this._browseError
          ? html`<div class="msg error">Fehler: ${this._browseError}</div>`
          : html`
            <div class="browse-list">
              ${this._browseItems.length === 0
                ? html`<div class="msg">Keine Einträge.</div>`
                : this._browseItems.map((item) => this._renderBrowseItem(item))}
            </div>
          `}
      </div>
    `;
  }

  private _renderBrowseItem(item: BrowseItem) {
    const icon = this._mediaTypeIcon(item.media_type);
    const imageUrl = item.image ? this._resolveImageUrl(item.image.path) : null;
    const isFolder = item.media_type === "folder";
    const isNav = HaMassCard._NAV_TYPES.has(item.media_type);

    const raw = item as unknown as Record<string, unknown>;
    const name = item.name
      || (raw["sort_name"] as string | undefined)
      || (raw["title"] as string | undefined)
      || item.item_id
      || "—";

    const artists = raw["artists"] as Array<{ name: string }> | undefined;
    const subtitle = artists?.length ? artists.map((a) => a.name).join(", ") : null;

    const stop = (e: Event) => e.stopPropagation();

    return html`
      <div class="browse-item" @click=${() => this._onBrowseItem(item)}>
        <div class="browse-item-art">
          ${imageUrl
            ? html`<img src=${imageUrl} alt="" />`
            : html`<ha-icon icon=${icon}></ha-icon>`}
        </div>
        <div class="browse-item-info">
          <span class="browse-item-name">${name}</span>
          ${subtitle ? html`<span class="browse-item-sub">${subtitle}</span>` : nothing}
        </div>

        <!-- Hover-Aktionen (wie LMS-Material): play / next / add -->
        ${item.uri ? html`
          <div class="browse-item-actions">
            <button class="bact" title="Jetzt spielen"
              @click=${(e: Event) => { stop(e); this._quickPlay(item, "play"); }}>
              <ha-icon icon="mdi:play"></ha-icon>
            </button>
            <button class="bact" title="Als Nächstes"
              @click=${(e: Event) => { stop(e); this._quickPlay(item, "next"); }}>
              <ha-icon icon="mdi:playlist-play"></ha-icon>
            </button>
            <button class="bact" title="Zur Warteschlange"
              @click=${(e: Event) => { stop(e); this._quickPlay(item, "add"); }}>
              <ha-icon icon="mdi:playlist-plus"></ha-icon>
            </button>
          </div>
        ` : nothing}

        ${isFolder || (isNav && !item.uri)
          ? html`<ha-icon class="browse-chevron" icon="mdi:chevron-right"></ha-icon>`
          : nothing}
      </div>
    `;
  }

  private _mediaTypeIcon(mediaType: string): string {
    return (
      {
        folder: "mdi:folder-music",
        artist: "mdi:account-music",
        album: "mdi:album",
        track: "mdi:music-note",
        playlist: "mdi:playlist-music",
        radio: "mdi:radio",
        podcast: "mdi:podcast",
        audiobook: "mdi:book-music",
      }[mediaType] ?? "mdi:music"
    );
  }

  // --- Tab Bar (LMS-Material-style) ---
  // Immer das gefüllte Icon — aktiv/inaktiv nur per CSS-Opacity.
  // *-outline Varianten sind in HA's MDI-Set nicht zuverlässig vorhanden.

  private _renderTabBar() {
    const tabs: { id: Tab; label: string; icon: string }[] = [
      { id: "browse",  label: "Browse",  icon: "mdi:music-box-multiple" },
      { id: "playing", label: "Playing", icon: "mdi:music-note" },
      { id: "queue",   label: "Queue",   icon: "mdi:playlist-music" },
    ];
    return html`
      <div class="tab-bar">
        ${tabs.map((t) => {
          const isActive = this._tab === t.id;
          return html`
            <button
              class="tab-btn ${isActive ? "active-nav" : "inactive-nav"}"
              @click=${() => this._onTabClick(t.id)}
            >
              ${isActive ? html`<div class="pill"></div>` : nothing}
              <ha-icon icon=${t.icon}></ha-icon>
              <span>${t.label}</span>
            </button>
          `;
        })}
      </div>
    `;
  }

  private _onTabClick(tab: Tab) {
    this._tab = tab;
    if (tab === "browse" && !this._browseItems.length && !this._browseLoading) {
      this._loadBrowse(undefined);
    }
  }

  // --- Helpers ---

  private _resolveImageUrl(path: string): string {
    if (path.startsWith("http")) return path;
    const base = this.config?.url?.replace(/^ws/, "http").replace("/ws", "");
    return `${base}/imageproxy?path=${encodeURIComponent(path)}&provider=url&media_type=0`;
  }

  private _formatTime(sec: number): string {
    const s = Math.floor(sec);
    const m = Math.floor(s / 60);
    const h = Math.floor(m / 60);
    const ss = String(s % 60).padStart(2, "0");
    const mm = String(m % 60).padStart(2, "0");
    return h > 0 ? `${h}:${mm}:${ss}` : `${m}:${ss}`;
  }

  // --- Styles ---

  static styles = css`
    :host {
      display: block;
      --accent: var(--primary-color, #03a9f4);
      --text: var(--primary-text-color, #212121);
      --text-sec: var(--secondary-text-color, #727272);
      --bg: var(--card-background-color, #fff);
      --divider: var(--divider-color, rgba(0,0,0,.12));
      --hover: var(--secondary-background-color, rgba(0,0,0,.04));
    }

    ha-card {
      display: flex;
      flex-direction: column;
      overflow: hidden;
      height: 500px;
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
    .msg.error { color: var(--error-color, #f44336); }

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

    .player-area { flex: 1; min-width: 0; position: relative; }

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
    .player-btn.clickable { cursor: pointer; }
    .player-btn.clickable:hover { background: var(--hover); }

    .player-name {
      font-size: 13px;
      color: var(--text-sec);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .chevron-icon { --mdc-icon-size: 16px; color: var(--text-sec); }

    .player-menu {
      position: absolute;
      top: calc(100% + 2px);
      left: 0;
      background: var(--bg);
      border: 1px solid var(--divider);
      border-radius: 8px;
      box-shadow: 0 4px 16px rgba(0,0,0,.18);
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
    .player-menu-item:hover { background: var(--hover); }
    .player-menu-item.active { color: var(--accent); font-weight: 600; }

    .vol-area { display: flex; align-items: center; gap: 4px; flex-shrink: 0; }
    .vol-icon { --mdc-icon-size: 18px; color: var(--text-sec); }
    .vol-area input[type="range"] {
      width: 80px;
      accent-color: var(--accent);
      cursor: pointer;
    }

    /* ── Tab content ── */
    .tab-content { flex: 1; overflow: hidden; }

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

    .cover-wrap { flex-shrink: 0; }
    .cover {
      width: 190px;
      height: 190px;
      border-radius: 8px;
      object-fit: cover;
      box-shadow: 0 6px 24px rgba(0,0,0,.3);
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
    .cover-placeholder ha-icon { --mdc-icon-size: 80px; color: var(--text-sec); }

    .track-info { width: 100%; max-width: 300px; text-align: center; }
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
    .time { font-size: 11px; color: var(--text-sec); flex-shrink: 0; min-width: 30px; }
    .time-r { text-align: right; }
    .progress-bar {
      flex: 1;
      height: 4px;
      border-radius: 2px;
      background: var(--divider);
      cursor: pointer;
      overflow: visible;
      position: relative;
    }
    .progress-bar:hover { height: 6px; margin-block: -1px; }
    .progress-fill {
      height: 100%;
      background: var(--accent);
      border-radius: 2px;
      transition: width .5s linear;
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
      transition: background .15s;
    }
    .icon-btn:hover { background: var(--hover); }

    .skip-btn ha-icon { --mdc-icon-size: 36px; }
    .play-btn ha-icon { --mdc-icon-size: 52px; }
    .side-btn ha-icon { --mdc-icon-size: 22px; }

    .side-btn { margin: 0 4px; }
    .side-btn.active { color: var(--accent); }
    .side-btn.dimmed { opacity: .4; }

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
    .q-item:hover { background: var(--hover); }
    .q-item.current { background: color-mix(in srgb, var(--accent) 10%, transparent); font-weight: 600; }
    .q-item.past { opacity: .38; }
    .q-num { width: 24px; text-align: right; font-size: 11px; color: var(--text-sec); flex-shrink: 0; }
    .q-play-icn { --mdc-icon-size: 14px; color: var(--accent); flex-shrink: 0; width: 24px; }
    .q-name { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .q-dur { font-size: 11px; color: var(--text-sec); flex-shrink: 0; }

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
    .back-btn ha-icon { --mdc-icon-size: 20px; }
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
    .browse-item:hover { background: var(--hover); }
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
    .browse-item-art img { width: 100%; height: 100%; object-fit: cover; }
    .browse-item-art ha-icon { --mdc-icon-size: 22px; color: var(--text-sec); }
    .browse-item-info {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 1px;
    }
    .browse-item-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .browse-item-sub {
      font-size: 11px;
      color: var(--text-sec);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .browse-chevron { --mdc-icon-size: 18px; color: var(--text-sec); flex-shrink: 0; }

    /* ── Hover-Aktions-Buttons (LMS-Material-Style) ── */
    .browse-item-actions {
      display: flex;
      align-items: center;
      gap: 0;
      flex-shrink: 0;
      opacity: 0;
      transition: opacity .12s;
    }
    .browse-item:hover .browse-item-actions { opacity: 1; }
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
    .bact:hover { color: var(--text); background: rgba(0,0,0,.06); }
    .bact ha-icon { --mdc-icon-size: 20px; }

    /* ── Toast ── */
    .toast {
      position: absolute;
      bottom: 60px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(0,0,0,.82);
      color: #fff;
      font-size: 13px;
      padding: 8px 18px;
      border-radius: 20px;
      white-space: nowrap;
      z-index: 60;
      pointer-events: none;
      animation: toast-in .15s ease;
    }
    @keyframes toast-in {
      from { opacity: 0; transform: translateX(-50%) translateY(6px); }
      to   { opacity: 1; transform: translateX(-50%) translateY(0); }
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
      transition: color .15s;
      overflow: hidden;
    }
    .tab-btn.active-nav { color: var(--accent); }
    .tab-btn.inactive-nav { opacity: .5; }
    .tab-btn.inactive-nav:hover { opacity: .8; color: var(--text); }
    .tab-btn ha-icon { --mdc-icon-size: 22px; }
    .tab-btn span {
      font-size: 10px;
      font-weight: 500;
      letter-spacing: .3px;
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
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    "ha-mass-card": HaMassCard;
  }
}
