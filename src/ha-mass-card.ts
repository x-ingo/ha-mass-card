import { LitElement, html, nothing, type PropertyValues } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { unsafeSVG } from "lit/directives/unsafe-svg.js";
import { cardStyles } from "./styles.js";
import { MassBackend } from "./backend/mass-backend.js";
import { LmsHaBackend } from "./backend/lms-ha-backend.js";
import { BackendRegistry } from "./backend/registry.js";
import type { Backend } from "./backend/types.js";
import { PlayerFeature } from "./mass/types.js";
import type {
  BrowseItem,
  CardConfig,
  HomeAssistant,
  MediaItemImage,
  Player,
  PlayerQueue,
  ProviderManifest,
  QueueItem,
  RepeatMode,
} from "./mass/types.js";
import "./editor/ha-mass-card-editor.js";
import {
  buildImageUrl,
  chooseSelection,
  httpBaseFromWsUrl,
  normalizeMdi,
  pickItemImage,
  smartBrowseLayout,
} from "./util.js";

// Wird beim Build aus package.json injiziert (vite.config.ts `define`); Fallback für Tests/tsc.
declare const __CARD_VERSION__: string;
const CARD_VERSION = typeof __CARD_VERSION__ !== "undefined" ? __CARD_VERSION__ : "dev";

type Tab = "playing" | "queue" | "browse";
type BrowseLayout = "list" | "grid";
/** Bild-Auflösung eines Browse-/Player-Items für Liste & Grid. */
type Visual =
  | { kind: "svg"; svg: string }
  | { kind: "img"; url: string }
  | { kind: "mdi"; icon: string };

@customElement("ha-mass-card")
export class HaMassCard extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ attribute: false }) config?: CardConfig;

  @state() private _connected = false;
  @state() private _error: string | null = null;
  @state() private _players: Player[] = [];
  @state() private _queues: PlayerQueue[] = [];
  @state() private _queueItems: QueueItem[] = [];
  @state() private _selectedPlayerId: string | null = null;
  @state() private _elapsed = 0;
  @state() private _tab: Tab = "playing";
  @state() private _playerMenuOpen = false;
  /** Lautstärke-Popover (wie Lyrion-Material: Lautsprecher-Button mit Prozentwert). */
  @state() private _volOpen = false;
  /** Browse-Eintrag, dessen Kontextmenü (⋮) offen ist. */
  @state() private _ctxItem: BrowseItem | null = null;
  /** Bild-URLs, die nicht geladen werden konnten → Ersatz-Icon statt „kaputtem Bild". */
  @state() private _brokenImgs = new Set<string>();
  @state() private _browseItems: BrowseItem[] = [];
  @state() private _browseLoading = false;
  @state() private _browseStack: {
    path: string | undefined;
    name: string;
    image?: MediaItemImage;
    /** Gesetzt ⇔ abspielbarer Container (Album/Playlist/Artist/…) → F4-Aktionsleiste. */
    uri?: string;
    /** Medientyp des Containers (für aria-label / Tooltip). */
    mediaType?: string;
    /** Gesetzt ⇔ Suchergebnis-Ebene → beim (Zurück-)Laden wird die Suche erneut ausgeführt.
     *  `path` = Such-Knoten (App-Suche, z. B. Spotty) oder null = globale Suche. */
    search?: { path: string | null; term: string };
    /** Container-Item (Album/Künstler/…) → Inhalt über `containerItems` statt `browse(uri)`. */
    item?: BrowseItem;
  }[] = [];
  @state() private _browseError: string | null = null;
  /** Such-Eingabe offen? Pfad = Such-Knoten (media_type "search"), null = globale Suche. */
  @state() private _searchOpen = false;
  @state() private _searchPath: string | null = null;
  @state() private _searchGlobal = false;
  @state() private _searchValue = "";
  @state() private _toast: string | null = null;
  @state() private _groupDialogOpen = false;
  @state() private _groupSelection = new Set<string>();
  @state() private _dragIndex: number | null = null;
  @state() private _dragOverIndex: number | null = null;
  /** null = Smart-Default je Ebene; sonst manuell gewählt (pro Sitzung sticky). */
  @state() private _browseViewOverride: BrowseLayout | null = null;
  /** Provider-Domain → Manifest (Logos), einmal beim Connect geladen. */
  @state() private _manifests = new Map<string, ProviderManifest>();
  /** war schon einmal verbunden → bei Abbruch Inhalt behalten + Reconnect-Badge statt Blank. */
  @state() private _everConnected = false;

  private _backend: Backend | null = null;
  /** url|token des aktiven Backends — verhindert Doppel-Init (B4). */
  private _backendKey: string | null = null;
  private _unsubEvents?: () => void;
  private _progressTimer?: ReturnType<typeof setInterval>;
  private _toastTimer?: ReturnType<typeof setTimeout>;
  private _lastElapsedUpdated = 0;
  private _playbackSpeed = 1;
  private _refreshTimer?: ReturnType<typeof setTimeout>;
  private _pendingRefresh = { players: false, queues: false, items: false };
  /** Optimistischer Power-Zustand pro Player bis zum nächsten echten Refresh. */
  private _optimisticPower = new Map<string, boolean>();
  private _browseCache = new Map<string, BrowseItem[]>();
  private _browseGeneration = 0;
  private _queueScrolled = false;
  /** true, sobald der Nutzer aktiv einen Player gewählt hat → keine Auto-Korrektur mehr. */
  private _userSelected = false;

  // --- HA Lovelace Card API ---

  setConfig(config: CardConfig): void {
    const hasUrl = !!config && typeof config.url === "string" && !!config.url.trim();
    const hasHaPlayers =
      !!config && Array.isArray(config.ha_players) && config.ha_players.length > 0;
    if (!hasUrl && !hasHaPlayers) {
      throw new Error(
        "ha-mass-card: 'url' (Music-Assistant-WebSocket) oder 'ha_players' " +
          "(LMS/HA-media_player-Entities) ist erforderlich.",
      );
    }
    if (hasUrl && !/^wss?:\/\//.test(config.url as string)) {
      throw new Error("ha-mass-card: 'url' muss mit ws:// oder wss:// beginnen.");
    }
    this.config = config;
  }

  static getStubConfig(): Partial<CardConfig> {
    return { url: "ws://192.168.2.102:8095/ws" };
  }

  static getConfigElement(): HTMLElement {
    return document.createElement("ha-mass-card-editor");
  }

  /** Konfigurierte Card-Höhe in px (A2). */
  private get _height(): number {
    return this.config?.height ?? 500;
  }

  /** Masonry-Sizing: Höhe in 50-px-Einheiten. */
  getCardSize(): number {
    return Math.max(1, Math.round(this._height / 50));
  }

  /** Sections-View-Sizing (12-Spalten-Raster, ~56 px/Reihe) (A1). */
  getGridOptions(): {
    rows: number;
    columns: number;
    min_columns: number;
    min_rows: number;
  } {
    return {
      rows: Math.max(4, Math.round(this._height / 56)),
      columns: 12,
      min_columns: 6,
      min_rows: 4,
    };
  }

  // --- Lifecycle ---

  connectedCallback(): void {
    super.connectedCallback();
    this._initClient();
    window.addEventListener("keydown", this._onKeyDown);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this._cleanup();
    window.removeEventListener("keydown", this._onKeyDown);
  }

  /** ESC schließt offene Overlays (A3). */
  private _onKeyDown = (e: KeyboardEvent): void => {
    if (e.key !== "Escape") return;
    if (this._groupDialogOpen) this._groupDialogOpen = false;
    else if (this._ctxItem) this._ctxItem = null;
    else if (this._volOpen) this._volOpen = false;
    else if (this._playerMenuOpen) this._playerMenuOpen = false;
    else return;
    e.stopPropagation();
  };

  protected updated(changed: PropertyValues): void {
    if (changed.has("config")) {
      // _initClient ist idempotent (Key-Guard) und räumt bei url/token-Wechsel selbst auf.
      this._initClient();
      this.style.setProperty("--mass-card-height", `${this._height}px`);
    }
    // Lovelace setzt `hass` bei jeder State-Änderung neu — an die Backends weiterreichen,
    // damit der LMS-Pfad (über `hass`) seinen State neu ableiten kann.
    if (changed.has("hass")) this._backend?.updateHass?.(this.hass);
    this._scrollQueueToCurrent();
  }

  /** Queue-Tab: beim Öffnen einmal zum laufenden Titel scrollen (wie Lyrion Material). */
  private _scrollQueueToCurrent(): void {
    if (this._effectiveTab !== "queue") {
      this._queueScrolled = false;
      return;
    }
    if (this._queueScrolled) return;
    const list = this.renderRoot.querySelector<HTMLElement>(".queue-list");
    const cur = list?.querySelector<HTMLElement>(".q-item.current");
    if (!list || !cur) return;
    this._queueScrolled = true;
    list.scrollTop = Math.max(
      0,
      cur.offsetTop - list.offsetTop - list.clientHeight / 2 + cur.offsetHeight / 2,
    );
  }

  // --- Client init ---

  private async _initClient(): Promise<void> {
    const url = this.config?.url;
    const haPlayers = this.config?.ha_players ?? [];
    if (!url && haPlayers.length === 0) return;

    // B6: Mixed-Content früh abfangen — HTTPS-Dashboard kann ws:// nicht laden.
    if (
      url &&
      typeof location !== "undefined" &&
      location.protocol === "https:" &&
      url.startsWith("ws://")
    ) {
      this._error =
        "HTTPS-Dashboard kann sich nicht zu ws:// verbinden (vom Browser blockiert). " +
        "Music Assistant per wss:// (TLS) anbinden.";
      this.requestUpdate();
      return;
    }

    // B4: existiert für diese Konfiguration schon ein Backend → nicht erneut verbinden.
    const key = `${url ?? ""}|${this.config?.token ?? ""}|${haPlayers.join(",")}`;
    if (this._backend && this._backendKey === key) return;
    this._cleanup();
    this._backendKey = key;

    this._error = null;
    const client = new BackendRegistry();
    if (url) client.setMass(new MassBackend(url, this.config?.token));
    if (haPlayers.length) client.setLms(new LmsHaBackend(haPlayers));
    this._backend = client;

    client.onStateChange = () => {
      if (this._backend !== client) return;
      this._connected = client.connected;
      if (client.connected) {
        this._everConnected = true;
        this._error = null;
        this._loadData(client);
      } else if (client.authFailed) {
        // B5: Token ungültig → klare, finale Fehlermeldung (kein Reconnect-Loop).
        this._error = client.lastError ?? "Authentifizierung fehlgeschlagen";
      }
      this.requestUpdate();
    };

    this._unsubEvents = client.onEvent((event) => {
      if (this._backend !== client) return;
      // Refreshes bündeln: Gruppieren/Auflösen löst einen Event-Sturm aus —
      // ohne Entprellung würde jeder Event ein players/all + queues/all auslösen
      // und die WS-Verbindung fluten (führte zu sekundenlangen Hängern).
      switch (event.kind) {
        case "queues":
          this._scheduleRefresh({ queues: true });
          break;
        case "queue-items":
          if (event.playerId === this._queueId) this._scheduleRefresh({ items: true });
          break;
        case "elapsed":
          // rein lokaler State, kein Netzwerk-Refresh
          if (event.playerId === this._queueId) {
            this._elapsed = event.elapsed;
            this._lastElapsedUpdated = Date.now();
          }
          break;
        case "players":
          this._scheduleRefresh({ players: true });
          break;
      }
    });

    // LMS-Backend mit dem aktuellen hass versorgen (markiert es als verbunden → initiales Laden).
    client.updateHass(this.hass);

    try {
      await client.connect();
    } catch (err) {
      if (this._backend === client) this._error = String(err);
    }
  }

  private async _loadData(client: Backend): Promise<void> {
    if (this._backend !== client) return;
    this._refreshManifests();
    await this._refreshPlayers();
    await this._refreshQueues();
    this._ensureSelection();
    if (this._queueId) await this._refreshQueueItems(this._queueId);
    this._startProgressTimer();
  }

  private _cleanup(): void {
    this._unsubEvents?.();
    this._unsubEvents = undefined;
    const client = this._backend;
    this._backend = null;
    this._backendKey = null;
    client?.disconnect();
    clearInterval(this._progressTimer);
    this._progressTimer = undefined;
    clearTimeout(this._toastTimer);
    clearTimeout(this._refreshTimer);
    this._refreshTimer = undefined;
  }

  private async _refreshPlayers(): Promise<void> {
    if (!this._backend) return;
    this._players = await this._backend.getPlayers();
    // echte Power-Zustände sind da → optimistische Overrides verwerfen
    this._optimisticPower.clear();
  }

  /** Provider-Manifeste (Logos) einmalig laden — ändern sich praktisch nie. */
  private async _refreshManifests(): Promise<void> {
    if (!this._backend) return;
    try {
      const manifests = await this._backend.getProviderManifests();
      const map = new Map<string, ProviderManifest>();
      for (const m of manifests) map.set(m.domain, m);
      this._manifests = map;
    } catch {
      // Logos sind optional; bei Fehler bleiben die mdi-Fallbacks.
    }
  }

  private async _refreshQueues(): Promise<void> {
    if (!this._backend) return;
    this._queues = await this._backend.getQueues();
    const q = this._currentQueue;
    if (q) {
      this._elapsed = q.elapsed_time;
      this._lastElapsedUpdated = Date.now();
      this._playbackSpeed = q.playback_speed ?? 1;
    }
  }

  private async _refreshQueueItems(queue_id: string): Promise<void> {
    if (!this._backend) return;
    this._queueItems = await this._backend.getQueueItems(queue_id);
  }

  /**
   * Bündelt Refreshes über ein kurzes Zeitfenster. Ein Event-Sturm (z.B. beim
   * Gruppieren/Auflösen) führt so zu höchstens einem Satz Round-Trips statt Dutzenden.
   */
  private _scheduleRefresh(what: { players?: boolean; queues?: boolean; items?: boolean }): void {
    if (what.players) this._pendingRefresh.players = true;
    if (what.queues) this._pendingRefresh.queues = true;
    if (what.items) this._pendingRefresh.items = true;
    if (this._refreshTimer) return;
    this._refreshTimer = setTimeout(async () => {
      this._refreshTimer = undefined;
      const p = this._pendingRefresh;
      this._pendingRefresh = { players: false, queues: false, items: false };
      if (p.players) await this._refreshPlayers();
      if (p.queues) await this._refreshQueues();
      // Auswahl nachziehen, falls das gewählte Gerät weggefallen/dazugekommen ist.
      if (p.players || p.queues) this._ensureSelection();
      if (p.items && this._queueId) this._refreshQueueItems(this._queueId);
    }, 250);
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
    const id = this._queueId;
    return this._queues.find((q) => q.queue_id === id) ?? null;
  }

  /**
   * Warteschlange, die ein Player tatsächlich spielt. Ein an einen anderen MA-Player gekoppelter
   * Player (`synced_to`) behält eine eigene, dann stillstehende Queue (alter Titel, weiterlaufende
   * Zeit) — angezeigt und gesteuert wird deshalb die des Leiters.
   */
  private _queueOwner(playerId: string | null): string | null {
    if (!playerId) return null;
    const leader = this._players.find((p) => p.player_id === playerId)?.synced_to;
    if (leader && this._queues.some((q) => q.queue_id === leader)) return leader;
    return playerId;
  }

  /** Queue-ID des gewählten Players (bei Kopplung: des Leiters). */
  private get _queueId(): string | null {
    return this._queueOwner(this._selectedPlayerId);
  }

  private get _currentPlayer(): Player | null {
    return this._players.find((p) => p.player_id === this._selectedPlayerId) ?? null;
  }

  /**
   * Hat der gewählte Player eine volle, editierbare Warteschlange? (MA immer; LMS nur bei
   * squeezebox.) Steuert die Sichtbarkeit des Queue-Tabs (Degradations-UX). Default `true`,
   * solange (noch) kein Player-Objekt vorliegt — verhindert Flackern beim Player-Flapping.
   */
  private get _queueAvailable(): boolean {
    const p = this._currentPlayer;
    return p ? this._supports(p, PlayerFeature.QUEUE) : true;
  }

  /** Tatsächlich angezeigter Tab — fällt auf "playing" zurück, wenn der Queue-Tab verborgen ist. */
  private get _effectiveTab(): Tab {
    return this._tab === "queue" && !this._queueAvailable ? "playing" : this._tab;
  }

  /**
   * Auswählbare Geräte = Vereinigung aus Playern UND Queues. Wichtig, weil ein überlasteter
   * MA-Server zeitweise `players/all=[]` liefert, die Queues (=steuerbare Geräte) aber bestehen
   * bleiben. So verschwindet die Auswahl nicht, sobald Player „wegflappen".
   */
  private _selectable(): { id: string; name: string; player: Player | null; isGroup: boolean }[] {
    const byId = new Map<
      string,
      { id: string; name: string; player: Player | null; isGroup: boolean }
    >();
    for (const q of this._queues) {
      if (q.available === false) continue;
      byId.set(q.queue_id, { id: q.queue_id, name: q.display_name, player: null, isGroup: false });
    }
    for (const p of this._players) {
      if (p.available === false) continue;
      const entry = byId.get(p.player_id);
      const name = this._playerName(p);
      const isGroup = p.type === "group";
      if (entry) {
        entry.player = p;
        entry.name = name;
        entry.isGroup = isGroup;
      } else {
        byId.set(p.player_id, { id: p.player_id, name, player: p, isGroup });
      }
    }
    return [...byId.values()];
  }

  /**
   * Stellt sicher, dass ein sinnvolles Gerät gewählt ist — robust gegen den Connect-Race
   * (s. chooseSelection). Wird bei jedem Refresh aufgerufen, daher idempotent.
   */
  private _ensureSelection(): void {
    const sel = this._selectable();
    const playingQ = this._queues.find((q) => q.active && q.state !== "idle");
    const prev = this._selectedPlayerId;
    const prevQ = this._queues.find((q) => q.queue_id === prev);
    const next = chooseSelection({
      candidateIds: sel.map((e) => e.id),
      preferred: this.config?.player_id,
      playingId: playingQ?.queue_id ?? null,
      prev,
      prevPlaying: !!prevQ && prevQ.active && prevQ.state !== "idle",
      userSelected: this._userSelected,
    });
    this._setSelectedPlayer(next);
  }

  /**
   * Setzt den gewählten Player und hält Browse-Routing konsistent: erst die Quelle beim
   * Backend aktualisieren, dann (bei MA↔LMS-Wechsel) den Browse-Tab zurücksetzen/neu laden —
   * sonst lädt der Reset noch über die alte Quelle.
   */
  private _setSelectedPlayer(id: string | null): void {
    const changed = id !== this._selectedPlayerId;
    // Treffer der globalen Suche gehören zur Suchquelle des alten Players (MA-URIs vs. SpotOn)
    // → bei jedem Playerwechsel verwerfen, nicht nur beim MA↔LMS-Wechsel.
    const sourceChanged =
      changed &&
      (this._sourceOf(id) !== this._sourceOf(this._selectedPlayerId) ||
        this._browseStack.some((l) => l.search?.path === null));
    this._selectedPlayerId = id;
    this._backend?.setActivePlayer?.(id);
    if (sourceChanged) this._resetBrowse();
  }

  // --- Actions ---

  private _cmd(fn: () => Promise<void>) {
    fn().then(() => this._refreshQueues());
  }

  private _onPlayPause() {
    if (this._backend && this._selectedPlayerId)
      this._cmd(() => this._backend!.playPause(this._queueId!));
  }
  private _onNext() {
    if (this._backend && this._selectedPlayerId)
      this._cmd(() => this._backend!.next(this._queueId!));
  }
  private _onPrevious() {
    if (this._backend && this._selectedPlayerId)
      this._cmd(() => this._backend!.previous(this._queueId!));
  }
  private _onShuffle() {
    const q = this._currentQueue;
    if (this._backend && q)
      this._backend.setShuffle(q.queue_id, !q.shuffle_enabled).then(() => this._refreshQueues());
  }
  private _onRepeat() {
    const q = this._currentQueue;
    if (!this._backend || !q) return;
    const cycle: Record<RepeatMode, RepeatMode> = { off: "one", one: "all", all: "off" };
    this._backend.setRepeat(q.queue_id, cycle[q.repeat_mode]).then(() => this._refreshQueues());
  }

  private _onVolumeChange(e: Event) {
    const vol = Number((e.target as HTMLInputElement).value);
    const player = this._currentPlayer;
    if (this._backend && player) this._backend.setVolume(player.player_id, vol);
  }

  /** Lautstärke relativ ändern (Symbole neben dem Regler: ±5, praktisch auf dem Handy). */
  private _stepVolume(delta: number) {
    const player = this._currentPlayer;
    if (!this._backend || !player) return;
    const cur = player.volume_level ?? 0;
    const next = Math.max(0, Math.min(100, Math.round(cur / 5) * 5 + delta));
    this._backend.setVolume(player.player_id, next);
  }

  private async _onSelectPlayer(playerId: string) {
    this._userSelected = true; // manuelle Wahl → keine Auto-Korrektur mehr
    this._playerMenuOpen = false;
    this._setSelectedPlayer(playerId); // aktualisiert Quelle + setzt Browse bei Quellenwechsel zurück
    await this._refreshQueues();
    const qid = this._queueId;
    if (qid) await this._refreshQueueItems(qid);
  }

  /** Quelle eines (namespaced) Player-IDs — zum Erkennen von MA↔LMS-Wechseln. */
  private _sourceOf(id: string | null): "ma" | "lms" {
    return id?.startsWith("lms-ha:") ? "lms" : "ma";
  }

  /** Browse-Tab vollständig zurücksetzen (Cache, Verlauf, Inhalte) und ggf. Wurzel neu laden. */
  private _resetBrowse() {
    this._browseCache.clear();
    this._browseStack = [];
    this._browseItems = [];
    this._browseError = null;
    this._browseLoading = false;
    this._browseViewOverride = null;
    this._browseGeneration++; // laufende Antworten verwerfen
    if (this._tab === "browse") this._loadBrowse(undefined);
  }

  private _onQueueItemClick(index: number) {
    if (this._backend && this._selectedPlayerId)
      this._backend.playIndex(this._queueId!, index).then(() => this._refreshQueues());
  }

  private _onProgressClick(e: MouseEvent, duration: number) {
    if (!duration || !this._selectedPlayerId || !this._backend) return;
    const bar = e.currentTarget as HTMLElement;
    const pos = Math.round((e.offsetX / bar.clientWidth) * duration);
    this._backend.seek(this._queueId!, pos);
  }

  // --- Player helpers (Identität, Features, Power) ---

  private _playerName(p: Player): string {
    return p.display_name || p.name || p.player_id;
  }

  private _supports(p: Player | null, feature: string): boolean {
    return !!p && Array.isArray(p.supported_features) && p.supported_features.includes(feature);
  }

  /** Power-fähige Player: an = powered===true. Player ohne POWER-Feature gelten als „immer an". */
  private _isPlayerOn(p: Player): boolean {
    // Optimistischer Zustand nach Klick (bis das player_updated-Event den echten Wert liefert)
    const opt = this._optimisticPower.get(p.player_id);
    if (opt !== undefined) return opt;
    if (!this._supports(p, PlayerFeature.POWER)) return true;
    return p.powered === true;
  }

  private _isGrouped(p: Player | null): boolean {
    return !!p && ((p.group_members?.length ?? 0) > 0 || !!p.synced_to);
  }

  private _onTogglePower(e: Event, p: Player) {
    e.stopPropagation();
    if (!this._backend) return;
    const target = !this._isPlayerOn(p);
    // Sofortiges Feedback: Button toggelt direkt; echter Wert kommt per player_updated.
    this._optimisticPower.set(p.player_id, target);
    this.requestUpdate();
    this._backend
      .setPower(p.player_id, target)
      .then(() => this._scheduleRefresh({ players: true }))
      .catch((err) => {
        // Bei Fehler zurückrollen und sichtbar melden (statt stummem No-Op).
        this._optimisticPower.delete(p.player_id);
        this._showToast(`Schalten fehlgeschlagen: ${err}`);
        this.requestUpdate();
      });
  }

  // --- Gruppieren (set_members) ---

  private _openGroupDialog() {
    const p = this._currentPlayer;
    if (!p) return;
    this._groupSelection = new Set(p.group_members ?? []);
    this._groupDialogOpen = true;
    this._playerMenuOpen = false;
  }

  private _closeGroupDialog() {
    this._groupDialogOpen = false;
  }

  private _onGroupToggle(playerId: string) {
    const next = new Set(this._groupSelection);
    if (next.has(playerId)) next.delete(playerId);
    else next.add(playerId);
    this._groupSelection = next;
  }

  private async _applyGroup() {
    const target = this._currentPlayer;
    if (!target || !this._backend) return;
    const before = new Set(target.group_members ?? []);
    const after = this._groupSelection;
    const toAdd = [...after].filter((id) => !before.has(id));
    const toRemove = [...before].filter((id) => !after.has(id));

    this._groupDialogOpen = false;

    if (toAdd.length === 0 && toRemove.length === 0) return;

    // Komplett aufgelöst → ungroup; sonst Delta via set_members (ein Befehl).
    if (after.size === 0) {
      await this._backend.ungroup(target.player_id);
    } else {
      await this._backend.setMembers(target.player_id, toAdd, toRemove);
    }
    // Zustand kommt per player_updated (Event-Sturm) — gebündelt nachziehen, nicht sofort.
    this._scheduleRefresh({ players: true, queues: true });
  }

  // --- Queue: Drag-Reorder & Entfernen ---

  private _onQueueDragStart(e: DragEvent, idx: number) {
    this._dragIndex = idx;
    e.dataTransfer?.setData("text/plain", String(idx));
    if (e.dataTransfer) e.dataTransfer.effectAllowed = "move";
  }

  private _onQueueDragOver(e: DragEvent, idx: number) {
    e.preventDefault();
    if (this._dragOverIndex !== idx) this._dragOverIndex = idx;
  }

  private _onQueueDrop(e: DragEvent, targetIdx: number) {
    e.preventDefault();
    const src = this._dragIndex;
    this._dragIndex = null;
    this._dragOverIndex = null;
    if (src === null || src === targetIdx || !this._backend || !this._selectedPlayerId) return;
    const item = this._queueItems[src];
    if (!item) return;
    const posShift = targetIdx - src;
    this._backend
      .moveQueueItem(this._queueId!, item.queue_item_id, posShift)
      .then(() => this._refreshQueueItems(this._queueId!));
  }

  private _onQueueDragEnd() {
    this._dragIndex = null;
    this._dragOverIndex = null;
  }

  private _onRemoveQueueItem(e: Event, item: QueueItem) {
    e.stopPropagation();
    if (!this._backend || !this._selectedPlayerId) return;
    this._backend
      .deleteQueueItem(this._queueId!, item.queue_item_id)
      .then(() => this._refreshQueueItems(this._queueId!));
  }

  // --- Render ---

  protected render() {
    if (!this.config?.url && !this.config?.ha_players?.length)
      return html`<ha-card><div class="msg error">Keine Quelle konfiguriert.</div></ha-card>`;
    if (this._error)
      return html`<ha-card
        ><div class="msg error">Verbindungsfehler: ${this._error}</div></ha-card
      >`;
    // Initialer Verbindungsaufbau: Platzhalter. Bei späterem Abbruch (schon mal verbunden)
    // bleibt der Inhalt stehen und wir zeigen nur ein Reconnect-Banner (B3).
    if (!this._connected && !this._everConnected)
      return html`<ha-card><div class="msg">Verbinde…</div></ha-card>`;

    const tab = this._effectiveTab;
    // Weichgezeichnetes Cover als Hintergrund auf allen Tabs → Tabwechsel wirkt nicht „springend".
    const coverUrl = this._imageUrl(
      this._currentQueue?.current_item?.image ??
        this._currentQueue?.current_item?.media_item?.image,
      512,
    );
    return html`
      <ha-card class="${this._connected ? "" : "reconnecting"} tab-${tab}">
        <div class="np-bgnd">
          ${coverUrl
            ? html`<div class="np-bgnd-cover" style="background-image:url('${coverUrl}')"></div>`
            : nothing}
        </div>
        ${!this._connected
          ? html`<div class="reconnect-bar">
              <ha-icon icon="mdi:lan-disconnect"></ha-icon> Verbindung verloren – neu verbinden…
            </div>`
          : nothing}
        ${this._renderHeader()}
        <div class="tab-content" @click=${this._closePopovers}>
          ${tab === "playing" ? this._renderPlaying() : nothing}
          ${tab === "queue" ? this._renderQueue() : nothing}
          ${tab === "browse" ? this._renderBrowse() : nothing}
        </div>
        ${tab !== "playing" ? this._renderMiniPlayer() : nothing} ${this._renderTabBar()}
        ${this._toast ? html`<div class="toast">${this._toast}</div>` : nothing}
        ${this._groupDialogOpen ? this._renderGroupDialog() : nothing}
        ${this._ctxItem ? this._renderContextMenu(this._ctxItem) : nothing}
      </ha-card>
    `;
  }

  private _closePopovers = (): void => {
    if (this._volOpen) this._volOpen = false;
    if (this._playerMenuOpen) this._playerMenuOpen = false;
  };

  // --- Header ---

  private _renderHeader() {
    const queue = this._currentQueue;
    const player = this._currentPlayer;
    const name = player ? this._playerName(player) : (queue?.display_name ?? "—");
    const vol = player?.volume_level ?? null;
    const hasMultiple = this._selectable().length > 1;
    const off = !!player && !this._isPlayerOn(player);
    const grouped = this._isGrouped(player);
    const playing = queue?.state === "playing";
    const showPlay = this._effectiveTab !== "playing" && !!queue;
    const toggleMenu = () => {
      this._volOpen = false;
      if (hasMultiple) this._playerMenuOpen = !this._playerMenuOpen;
    };

    return html`
      <div class="header">
        <div class="player-area">
          <button
            class="player-btn ${hasMultiple ? "clickable" : ""}"
            ?disabled=${!hasMultiple}
            @click=${toggleMenu}
          >
            ${hasMultiple
              ? html`<ha-icon class="menu-icon" icon="mdi:menu"></ha-icon>`
              : player
                ? this._renderVisual(this._playerVisual(player), "hdr-type")
                : nothing}
            <span class="player-name ${off ? "dimmed" : ""}">${name}</span>
            ${grouped
              ? html`<ha-icon
                  class="link-icon"
                  icon="mdi:link-variant"
                  title="Gruppiert — Gruppierung bearbeiten"
                  @click=${(e: Event) => {
                    e.stopPropagation();
                    this._openGroupDialog();
                  }}
                ></ha-icon>`
              : nothing}
          </button>
          ${this._playerMenuOpen ? this._renderPlayerMenu() : nothing}
        </div>
        ${vol !== null
          ? html`<div class="vol-area">
              <button
                class="hdr-btn vol-btn"
                title="Lautstärke"
                @click=${() => {
                  this._playerMenuOpen = false;
                  this._volOpen = !this._volOpen;
                }}
              >
                <ha-icon
                  icon=${vol === 0
                    ? "mdi:volume-off"
                    : vol < 40
                      ? "mdi:volume-medium"
                      : "mdi:volume-high"}
                ></ha-icon>
                <span class="vol-pct">${Math.round(vol)}%</span>
              </button>
              ${this._volOpen
                ? html`<div class="vol-pop">
                    <button
                      class="icon-btn vol-step"
                      title="Leiser (−5)"
                      @click=${() => this._stepVolume(-5)}
                    >
                      <ha-icon icon="mdi:volume-low"></ha-icon>
                    </button>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      .value=${String(vol)}
                      @change=${this._onVolumeChange}
                    />
                    <button
                      class="icon-btn vol-step"
                      title="Lauter (+5)"
                      @click=${() => this._stepVolume(5)}
                    >
                      <ha-icon icon="mdi:volume-high"></ha-icon>
                    </button>
                  </div>`
                : nothing}
            </div>`
          : nothing}
        ${showPlay
          ? html`<button
              class="hdr-btn hdr-play"
              title=${playing ? "Pause" : "Play"}
              @click=${this._onPlayPause}
            >
              <ha-icon icon=${playing ? "mdi:pause" : "mdi:play"}></ha-icon>
            </button>`
          : nothing}
      </div>
    `;
  }

  /** Kleine Leiste über der Navigation: Fortschrittslinie + „Titel • Künstler" (Lyrion Material). */
  private _renderMiniPlayer() {
    const item = this._currentQueue?.current_item ?? null;
    if (!item) return nothing;
    const duration = item.duration ?? 0;
    const progress = duration > 0 ? Math.min((this._elapsed / duration) * 100, 100) : 0;
    const artist = this._artistLine(item);
    const title = item.media_item?.name ?? item.name ?? "";
    return html`
      <div class="mini-player" @click=${() => this._onTabClick("playing")}>
        <div class="mini-progress"><div class="mini-fill" style="width:${progress}%"></div></div>
        <div class="mini-text">${title}${artist ? html` • ${artist}` : nothing}</div>
      </div>
    `;
  }

  /** ⋮-Kontextmenü eines Browse-Eintrags: Jetzt spielen / Als Nächstes / Zur Warteschlange. */
  private _renderContextMenu(item: BrowseItem) {
    const act = (opt: "play" | "next" | "add") => () => {
      this._ctxItem = null;
      this._quickPlay(item, opt);
    };
    return html`
      <div class="dialog-backdrop" @click=${() => (this._ctxItem = null)}>
        <div class="dialog ctx-menu" role="menu" @click=${(e: Event) => e.stopPropagation()}>
          <div class="dialog-title">${item.name}</div>
          <div class="dialog-body">
            <div class="grp-item" role="menuitem" @click=${act("play")}>
              <ha-icon class="grp-check" icon="mdi:play"></ha-icon>
              <span class="grp-name">Jetzt spielen</span>
            </div>
            <div class="grp-item" role="menuitem" @click=${act("next")}>
              <ha-icon class="grp-check" icon="mdi:playlist-play"></ha-icon>
              <span class="grp-name">Als Nächstes spielen</span>
            </div>
            <div class="grp-item" role="menuitem" @click=${act("add")}>
              <ha-icon class="grp-check" icon="mdi:playlist-plus"></ha-icon>
              <span class="grp-name">Zur Warteschlange hinzufügen</span>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  private _renderPlayerMenu() {
    const entries = this._selectable();
    const standard = entries.filter((e) => !e.isGroup);
    const groups = entries.filter((e) => e.isGroup);
    const hasGroups = groups.length > 0;
    const current = this._currentPlayer;
    const canGroup = this._supports(current, PlayerFeature.SET_MEMBERS);

    const row = (e: { id: string; name: string; player: Player | null }) => {
      const isActive = e.id === this._selectedPlayerId;
      const p = e.player;
      const playing = p
        ? p.playback_state === "playing"
        : this._queues.find((q) => q.queue_id === this._queueOwner(e.id))?.state === "playing";
      const hasPower = !!p && this._supports(p, PlayerFeature.POWER);
      const on = p ? this._isPlayerOn(p) : true;
      const visual: Visual = p ? this._playerVisual(p) : { kind: "mdi", icon: "mdi:speaker" };
      return html`
        <div
          class="player-menu-item ${isActive ? "active" : ""}"
          @click=${() => this._onSelectPlayer(e.id)}
        >
          ${this._renderVisual(visual, "pm-type")}
          <span class="pm-badge">
            ${playing ? html`<ha-icon icon="mdi:play"></ha-icon>` : nothing}
          </span>
          <span class="pm-name ${hasPower && !on ? "dimmed" : ""}">${e.name}</span>
          ${hasPower && p
            ? html`<button
                class="pm-power ${on ? "on" : "off"}"
                title=${on ? `${e.name} ausschalten` : `${e.name} einschalten`}
                @click=${(ev: Event) => this._onTogglePower(ev, p)}
              >
                <ha-icon icon="mdi:power"></ha-icon>
              </button>`
            : nothing}
        </div>
      `;
    };

    return html`
      <div class="player-menu">
        ${hasGroups && standard.length
          ? html`<div class="pm-subheader">Standard-Player</div>`
          : nothing}
        ${standard.map(row)} ${hasGroups ? html`<div class="pm-subheader">Gruppen</div>` : nothing}
        ${groups.map(row)}
        ${canGroup
          ? html` <div class="pm-divider"></div>
              <div class="player-menu-item pm-action" @click=${() => this._openGroupDialog()}>
                <ha-icon class="pm-action-icon" icon="mdi:link-variant"></ha-icon>
                <span class="pm-name">Gruppieren …</span>
              </div>`
          : nothing}
      </div>
    `;
  }

  // --- Gruppieren-Dialog ---

  private _renderGroupDialog() {
    const target = this._currentPlayer;
    if (!target) return nothing;
    const candidateIds = target.can_group_with ?? [];
    const candidates = candidateIds
      .map((id) => this._players.find((p) => p.player_id === id))
      .filter((p): p is Player => !!p);
    const count = this._groupSelection.size;

    return html`
      <div class="dialog-backdrop" @click=${() => this._closeGroupDialog()}>
        <div
          class="dialog"
          role="dialog"
          aria-modal="true"
          aria-label="Player gruppieren"
          @click=${(e: Event) => e.stopPropagation()}
        >
          <div class="dialog-title">Player gruppieren mit „${this._playerName(target)}"</div>
          <div class="dialog-body">
            ${candidates.length === 0
              ? html`<div class="msg">Keine gruppierbaren Player verfügbar.</div>`
              : candidates.map((p) => {
                  const checked = this._groupSelection.has(p.player_id);
                  return html`
                    <div class="grp-item" @click=${() => this._onGroupToggle(p.player_id)}>
                      <ha-icon
                        class="grp-check ${checked ? "checked" : ""}"
                        icon=${checked ? "mdi:checkbox-marked" : "mdi:checkbox-blank-outline"}
                      ></ha-icon>
                      <span class="grp-name">${this._playerName(p)}</span>
                    </div>
                  `;
                })}
          </div>
          <div class="dialog-actions">
            <span class="grp-count">${count} ${count === 1 ? "Player" : "Player"}</span>
            <span class="spacer"></span>
            <button class="dialog-btn" @click=${() => this._closeGroupDialog()}>Abbrechen</button>
            <button class="dialog-btn primary" @click=${() => this._applyGroup()}>
              Gruppieren
            </button>
          </div>
        </div>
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
    const imageUrl = this._imageUrl(item?.image ?? item?.media_item?.image, 512);
    const shuffle = queue?.shuffle_enabled ?? false;
    const repeat = queue?.repeat_mode ?? "off";
    const artist = this._artistLine(item);
    const album = item?.media_item?.album?.name;
    const pos =
      queue && queue.current_index !== null && queue.items > 0
        ? `${queue.current_index + 1} von ${queue.items}`
        : "";

    return html`
      <div class="playing-view">
        <!-- Cover -->
        <div class="cover-area">
          ${imageUrl
            ? html`<img class="cover" src=${imageUrl} alt="" />`
            : html`<div class="cover cover-placeholder">
                <ha-icon icon="mdi:music-note"></ha-icon>
              </div>`}
        </div>

        <!-- Titel / von Künstler / aus Album -->
        <div class="track-info">
          <div class="track-title">${item?.media_item?.name ?? item?.name ?? "—"}</div>
          ${artist
            ? html`<div class="track-sub"><span class="pre">von</span> ${artist}</div>`
            : nothing}
          ${album
            ? html`<div class="track-sub"><span class="pre">aus</span> ${album}</div>`
            : nothing}
        </div>

        <!-- Fortschritt -->
        <div class="np-pos">${pos}</div>
        <div class="progress-wrap">
          <span class="time">${this._formatTime(this._elapsed)}</span>
          <div class="progress-bar" @click=${(e: MouseEvent) => this._onProgressClick(e, duration)}>
            <div class="progress-fill" style="width:${progress}%"></div>
          </div>
          <span class="time time-r">${duration ? this._formatTime(duration) : ""}</span>
        </div>

        <!-- Transport -->
        <div class="transport">
          <button
            class="icon-btn side-btn ${shuffle ? "active" : "dimmed"}"
            @click=${this._onShuffle}
            title="Zufall"
          >
            <ha-icon icon=${shuffle ? "mdi:shuffle-variant" : "mdi:shuffle-disabled"}></ha-icon>
          </button>
          <button class="icon-btn skip-btn" @click=${this._onPrevious} title="Zurück">
            <ha-icon icon="mdi:skip-previous"></ha-icon>
          </button>
          <button
            class="icon-btn play-btn"
            @click=${this._onPlayPause}
            title=${playing ? "Pause" : "Play"}
          >
            <ha-icon icon=${playing ? "mdi:pause" : "mdi:play"}></ha-icon>
          </button>
          <button class="icon-btn skip-btn" @click=${this._onNext} title="Weiter">
            <ha-icon icon="mdi:skip-next"></ha-icon>
          </button>
          <button
            class="icon-btn side-btn ${repeat !== "off" ? "active" : "dimmed"}"
            @click=${this._onRepeat}
            title="Wiederholen"
          >
            <ha-icon
              icon=${repeat === "one"
                ? "mdi:repeat-once"
                : repeat === "all"
                  ? "mdi:repeat"
                  : "mdi:repeat-off"}
            ></ha-icon>
          </button>
        </div>
      </div>
    `;
  }

  // --- Tab: Queue ---

  private _renderQueue() {
    const queue = this._currentQueue;
    const currentIdx = queue?.current_index ?? null;
    if (!this._queueItems.length) return html`<div class="msg">Warteschlange ist leer.</div>`;
    const total = this._queueItems.reduce((n, i) => n + (i.duration ?? 0), 0);
    const shuffle = queue?.shuffle_enabled ?? false;
    const repeat = queue?.repeat_mode ?? "off";

    return html`
      <div class="queue-view">
        <div class="sub-toolbar">
          <div class="sub-info">
            <div>${this._queueItems.length} Titel</div>
            <div class="sub-info-2">${total ? this._formatTime(total) : ""}</div>
          </div>
          <span class="browse-spacer"></span>
          <button class="icon-btn ${shuffle ? "" : "off"}" title="Zufall" @click=${this._onShuffle}>
            <ha-icon icon=${shuffle ? "mdi:shuffle-variant" : "mdi:shuffle-disabled"}></ha-icon>
          </button>
          <button
            class="icon-btn ${repeat === "off" ? "off" : ""}"
            title="Wiederholen"
            @click=${this._onRepeat}
          >
            <ha-icon
              icon=${repeat === "one"
                ? "mdi:repeat-once"
                : repeat === "all"
                  ? "mdi:repeat"
                  : "mdi:repeat-off"}
            ></ha-icon>
          </button>
        </div>
        <div class="queue-list">
          ${this._queueItems.map((item, idx) => {
            const isCurrent = currentIdx !== null && idx === currentIdx;
            const isUpcoming = currentIdx !== null && idx > currentIdx;
            const isDragOver = this._dragOverIndex === idx && this._dragIndex !== null;
            const cover = this._imageUrl(item.image ?? item.media_item?.image);
            const artist = this._artistLine(item);
            const album = item.media_item?.album?.name;
            return html`
              <div
                class="q-item ${isCurrent ? "current" : ""} ${isDragOver ? "drag-over" : ""}"
                draggable=${isUpcoming ? "true" : "false"}
                @click=${() => this._onQueueItemClick(idx)}
                @dragstart=${(e: DragEvent) => this._onQueueDragStart(e, idx)}
                @dragover=${(e: DragEvent) => this._onQueueDragOver(e, idx)}
                @drop=${(e: DragEvent) => this._onQueueDrop(e, idx)}
                @dragend=${() => this._onQueueDragEnd()}
              >
                <div class="q-art">
                  ${cover && !this._brokenImgs.has(cover)
                    ? html`<img
                        src=${cover}
                        alt=""
                        loading="lazy"
                        @error=${() => this._markBroken(cover)}
                      />`
                    : html`<ha-icon icon="mdi:music-note"></ha-icon>`}
                  ${isCurrent
                    ? html`<ha-icon class="q-play-icn" icon="mdi:play-circle"></ha-icon>`
                    : nothing}
                </div>
                <div class="q-info">
                  <div class="q-name">${item.name}</div>
                  ${artist ? html`<div class="q-sub">${artist}</div>` : nothing}
                  ${album ? html`<div class="q-sub">${album}</div>` : nothing}
                </div>
                <span class="q-dur">${item.duration ? this._formatTime(item.duration) : ""}</span>
                ${isUpcoming
                  ? html`<button
                      class="q-remove"
                      title="Aus Warteschlange entfernen"
                      @click=${(e: Event) => this._onRemoveQueueItem(e, item)}
                    >
                      <ha-icon icon="mdi:close"></ha-icon>
                    </button>`
                  : html`<span class="q-remove-ph"></span>`}
              </div>
            `;
          })}
        </div>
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

    if (!this._backend) return;

    // Generation-Counter: veraltete Antworten werden verworfen
    const gen = ++this._browseGeneration;
    this._browseLoading = true;
    this._browseError = null;

    try {
      const raw = await this._backend.browse(path);
      if (this._browseGeneration !== gen) return;
      // C3: MAs ".."-Parent-Eintrag rausfiltern — wir haben einen eigenen Zurück-Button.
      const items = raw.filter((i) => i.name !== ".." && i.name?.trim() !== "..");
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
    "folder",
    "album",
    "artist",
    "playlist",
    "podcast",
    "audiobook",
  ]);

  private async _onBrowseItem(item: BrowseItem) {
    const raw = item as unknown as Record<string, unknown>;
    const name = item.name || (raw["sort_name"] as string) || item.item_id || "—";

    // Such-Eingabe-Knoten → Eingabefeld öffnen statt navigieren.
    if (item.media_type === "search") {
      this._openSearch(item.path ?? null);
      return;
    }

    if (item.media_type === "folder") {
      // F4: Manche Ordner sind als Ganzes abspielbar (LMS-Plugin-Container wie Spotty-Playlists),
      // obwohl HA sie nicht als nav-Typ mit uri liefert. Das Backend entscheidet die Play-URI.
      this._browseStack = [
        ...this._browseStack,
        {
          path: item.path,
          name,
          image: this._itemImage(item) ?? undefined,
          uri: this._backend?.folderPlayUri?.(item),
          mediaType: item.media_type,
        },
      ];
      await this._loadBrowse(item.path);
      return;
    }

    // Album / Artist / Playlist / Podcast → in den Inhalt navigieren.
    // Cover merken → Tracks im Inneren erben es (sie haben oft kein eigenes image).
    // Hörbücher aus der globalen Suche haben keinen browsebaren Inhalt (Kapitel stecken im
    // Item selbst) → direkt abspielen statt eine leere Ebene zu öffnen.
    if (item.media_type === "audiobook" && this._inGlobalSearch && item.uri) {
      this._quickPlay(item, "play");
      return;
    }

    if (HaMassCard._NAV_TYPES.has(item.media_type) && item.uri) {
      this._browseStack = [
        ...this._browseStack,
        {
          path: item.uri,
          name,
          image: this._itemImage(item) ?? undefined,
          uri: item.uri,
          mediaType: item.media_type,
          item,
        },
      ];
      await this._loadContainer(item);
      return;
    }

    // Track / Radio → sofort abspielen
    if (item.uri) this._quickPlay(item, "play");
  }

  private _quickPlay(item: BrowseItem, option: "play" | "next" | "add") {
    if (item.uri) this._playUri(item.uri, option);
  }

  /**
   * Spielt/reiht eine beliebige URI ein — Einzel-Item (F2) wie ganzer Container (F4)
   * nutzen dieselbe Pipeline: Tab-Wechsel, Toast-Texte, Refresh, Fehler-Toast.
   */
  private _playUri(uri: string, option: "play" | "next" | "add") {
    if (!this._selectedPlayerId || !this._backend) return;
    // "Jetzt spielen" soll die Queue ersetzen (REPLACE), nicht nur einfügen (PLAY).
    const maOption = option === "play" ? "replace" : option;
    this._backend
      .playMedia(this._queueId!, uri, maOption)
      .then(() => this._refreshQueues())
      .catch((err) => this._showToast(String(err instanceof Error ? err.message : err)));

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
    this._toastTimer = setTimeout(() => {
      this._toast = null;
    }, 2500);
  }

  private async _onBrowseBack() {
    const stack = [...this._browseStack];
    stack.pop();
    this._browseStack = stack;
    const parent = stack[stack.length - 1];
    // Zurück auf eine Suchergebnis-Ebene → Suche erneut ausführen, sonst normal browsen.
    if (parent?.search) await this._loadSearch(parent.search);
    else if (parent?.item) await this._loadContainer(parent.item);
    else await this._loadBrowse(parent?.path);
  }

  /**
   * Container-Inhalt laden: erst über die Item-API des Backends (MA: album_tracks,
   * artist_albums, …), sonst wie bisher per `browse(uri)` (LMS, MA-Ordner).
   */
  private async _loadContainer(item: BrowseItem): Promise<void> {
    const key = `item:${item.uri ?? item.item_id}`;
    const cached = this._browseCache.get(key);
    if (cached) {
      this._browseItems = cached;
      this._browseLoading = false;
      this._browseError = null;
      return;
    }
    if (!this._backend?.containerItems) {
      await this._loadBrowse(item.uri);
      return;
    }
    const gen = ++this._browseGeneration;
    this._browseLoading = true;
    this._browseError = null;
    try {
      const items = await this._backend.containerItems(item);
      if (this._browseGeneration !== gen) return;
      if (items === null) {
        this._browseLoading = false;
        await this._loadBrowse(item.uri);
        return;
      }
      this._browseCache.set(key, items);
      this._browseItems = items;
    } catch (e) {
      if (this._browseGeneration !== gen) return;
      this._browseError = String(e instanceof Error ? e.message : e);
    } finally {
      if (this._browseGeneration === gen) this._browseLoading = false;
    }
  }

  /** Aktuelle Ebene = Treffer der globalen Suche? (Typ-Label in der Zeile, Listen-Layout) */
  private get _inGlobalSearch(): boolean {
    const top = this._browseStack[this._browseStack.length - 1];
    return !!top?.search && top.search.path === null;
  }

  // --- Suche (App-Kontext, z. B. Spotty, oder global über die Quelle des Players) ---

  private _openSearch(path: string | null, global = false) {
    if (!path && !global) return;
    this._searchPath = path;
    this._searchGlobal = global;
    this._searchValue = "";
    this._searchOpen = true;
    // Fokus ins Eingabefeld, sobald gerendert.
    this.updateComplete.then(() => {
      const el = this.renderRoot.querySelector<HTMLInputElement>(".search-input");
      el?.focus();
    });
  }

  private _cancelSearch() {
    this._searchOpen = false;
    this._searchValue = "";
    this._searchPath = null;
    this._searchGlobal = false;
  }

  private async _submitSearch() {
    const term = this._searchValue.trim();
    const path = this._searchGlobal ? null : this._searchPath;
    if (!term || (!path && !this._searchGlobal)) return;
    this._searchOpen = false;
    // Neue Browse-Ebene für die Treffer; Parameter merken (Zurück-Navigation re-runnt die Suche).
    this._browseStack = [
      ...this._browseStack,
      { path: undefined, name: `Suche: ${term}`, search: { path, term } },
    ];
    await this._loadSearch({ path, term });
  }

  private async _loadSearch(s: { path: string | null; term: string }) {
    const backend = this._backend;
    if (!backend) return;
    const run =
      s.path === null
        ? backend.globalSearch?.bind(backend, s.term)
        : backend.search?.bind(backend, s.path, s.term);
    if (!run) return;
    const gen = ++this._browseGeneration;
    this._browseLoading = true;
    this._browseError = null;
    try {
      const items = await run();
      if (this._browseGeneration !== gen) return;
      this._browseItems = items;
    } catch (e) {
      if (this._browseGeneration !== gen) return;
      this._browseError = String(e instanceof Error ? e.message : e);
    } finally {
      if (this._browseGeneration === gen) this._browseLoading = false;
    }
  }

  private _renderBrowse() {
    const inRoot = this._browseStack.length === 0;
    const currentName = this._browseStack[this._browseStack.length - 1]?.name ?? "Browse";

    const layout = this._browseLayout;

    // F4: Aktionen auf den ganzen Container nur bei abspielbarem Nav-Container (uri gesetzt)
    // und nur bei befüllter Liste (nicht während Laden/Fehler/leer, F4c).
    const container = this._browseStack[this._browseStack.length - 1];
    const showActions =
      !!container?.uri &&
      !this._browseLoading &&
      !this._browseError &&
      this._browseItems.length > 0 &&
      // Nur wenn die geladene Liste aus abspielbaren Einträgen besteht (Tracks/Alben mit uri).
      // Schließt reine Navigations-Ordner aus (z. B. Spotty „Suchen"/„Genres", App-Wurzel),
      // deren Kinder selbst wieder uri-lose Ordner sind.
      this._browseItems.every((i) => !!i.uri);
    const noPlayer = !this._selectedPlayerId;

    return html`
      <div class="browse-view">
        <!-- Breadcrumb / Back / Container-Aktionen / Layout-Toggle -->
        <div class="browse-header">
          ${this._searchOpen
            ? this._renderSearchBar()
            : html`
                ${!inRoot
                  ? html` <button class="icon-btn back-btn" @click=${this._onBrowseBack}>
                      <ha-icon icon="mdi:arrow-left"></ha-icon>
                    </button>`
                  : nothing}
                <span class="browse-title">${currentName}</span>
                <span class="browse-spacer"></span>
                ${showActions ? this._renderContainerActions(container!.uri!, noPlayer) : nothing}
                ${this._backend?.canGlobalSearch?.()
                  ? html`<button
                      class="icon-btn"
                      title="Musik suchen"
                      aria-label="Musik suchen"
                      @click=${() => this._openSearch(null, true)}
                    >
                      <ha-icon icon="mdi:magnify"></ha-icon>
                    </button>`
                  : nothing}
                <button
                  class="icon-btn layout-btn"
                  title=${layout === "grid" ? "Als Liste anzeigen" : "Als Raster anzeigen"}
                  @click=${() => this._toggleBrowseLayout(layout)}
                >
                  <ha-icon icon=${layout === "grid" ? "mdi:view-list" : "mdi:view-grid"}></ha-icon>
                </button>
              `}
        </div>

        <!-- Body: Loading / Error / Items -->
        ${this._browseLoading
          ? html`<div class="msg">Lade…</div>`
          : this._browseError
            ? html`<div class="msg error">Fehler: ${this._browseError}</div>`
            : this._browseItems.length === 0
              ? html`<div class="msg">Keine Einträge.</div>`
              : layout === "grid"
                ? this._renderBrowseGrid(inRoot)
                : html`<div class="browse-list">
                    ${this._browseItems.map((item) => this._renderBrowseItem(item, inRoot))}
                  </div>`}
      </div>
    `;
  }

  /** Such-Eingabezeile im Browse-Header (App-Kontext, z. B. Spotty). */
  private _renderSearchBar() {
    return html`
      <ha-icon class="search-icon" icon="mdi:magnify"></ha-icon>
      <input
        class="search-input"
        type="search"
        .value=${this._searchValue}
        placeholder=${this._searchGlobal ? "Künstler, Album, Titel, Sender…" : "Suchbegriff…"}
        @input=${(e: Event) => (this._searchValue = (e.target as HTMLInputElement).value)}
        @keydown=${(e: KeyboardEvent) => {
          if (e.key === "Enter") this._submitSearch();
          else if (e.key === "Escape") this._cancelSearch();
        }}
      />
      <button class="icon-btn" title="Suchen" @click=${this._submitSearch}>
        <ha-icon icon="mdi:magnify"></ha-icon>
      </button>
      <button class="icon-btn" title="Abbrechen" @click=${this._cancelSearch}>
        <ha-icon icon="mdi:close"></ha-icon>
      </button>
    `;
  }

  /** F4: Drei Knöpfe (Play/Als Nächstes/Zur Warteschlange) für den ganzen Container + Trenner. */
  private _renderContainerActions(uri: string, disabled: boolean) {
    const act = (option: "play" | "next" | "add") => () => {
      if (!disabled) this._playUri(uri, option);
    };
    const tip = (label: string) => (disabled ? "Kein Player gewählt" : label);
    return html`
      <button
        class="bact"
        aria-label="Jetzt spielen"
        title=${tip("Jetzt spielen")}
        ?disabled=${disabled}
        @click=${act("play")}
      >
        <ha-icon icon="mdi:play"></ha-icon>
      </button>
      <button
        class="bact"
        aria-label="Als Nächstes"
        title=${tip("Als Nächstes")}
        ?disabled=${disabled}
        @click=${act("next")}
      >
        <ha-icon icon="mdi:playlist-play"></ha-icon>
      </button>
      <button
        class="bact"
        aria-label="Zur Warteschlange"
        title=${tip("Zur Warteschlange")}
        ?disabled=${disabled}
        @click=${act("add")}
      >
        <ha-icon icon="mdi:playlist-plus"></ha-icon>
      </button>
      <span class="browse-header-divider"></span>
    `;
  }

  private _toggleBrowseLayout(current: BrowseLayout) {
    this._browseViewOverride = current === "grid" ? "list" : "grid";
  }

  private _renderBrowseGrid(inRoot: boolean) {
    return html`
      <div class="browse-grid">
        ${this._browseItems.map((item) => {
          const visual = this._browseVisual(item, inRoot);
          const raw = item as unknown as Record<string, unknown>;
          const name =
            item.name ||
            (raw["sort_name"] as string) ||
            (raw["title"] as string) ||
            item.item_id ||
            "—";
          const artists = raw["artists"] as Array<{ name: string }> | undefined;
          const subtitle = artists?.length ? artists.map((a) => a.name).join(", ") : null;
          const stop = (e: Event) => e.stopPropagation();
          return html`
            <div class="grid-tile" @click=${() => this._onBrowseItem(item)}>
              <div class="grid-art">
                ${this._renderVisual(visual, "grid-art-vis", this._mediaTypeIcon(item.media_type))}
                ${item.uri
                  ? html`<button
                      class="grid-more"
                      title="Aktionen"
                      @click=${(e: Event) => {
                        stop(e);
                        this._ctxItem = item;
                      }}
                    >
                      <ha-icon icon="mdi:dots-vertical"></ha-icon>
                    </button>`
                  : nothing}
              </div>
              <div class="grid-name">${name}</div>
              ${subtitle ? html`<div class="grid-sub">${subtitle}</div>` : nothing}
            </div>
          `;
        })}
      </div>
    `;
  }

  private _renderBrowseItem(item: BrowseItem, inRoot = false) {
    const visual = this._browseVisual(item, inRoot);
    const isFolder = item.media_type === "folder";
    const isNav = HaMassCard._NAV_TYPES.has(item.media_type);

    const raw = item as unknown as Record<string, unknown>;
    const name =
      item.name ||
      (raw["sort_name"] as string | undefined) ||
      (raw["title"] as string | undefined) ||
      item.item_id ||
      "—";

    const artists = raw["artists"] as Array<{ name: string }> | undefined;
    const artistLine = artists?.length ? artists.map((a) => a.name).join(", ") : null;
    // Globale Suche: gemischte Typen → Typ voranstellen („Album · The Beatles").
    const typeLabel = this._inGlobalSearch ? HaMassCard._TYPE_LABELS[item.media_type] : undefined;
    const subtitle = typeLabel
      ? artistLine
        ? `${typeLabel} · ${artistLine}`
        : typeLabel
      : artistLine;

    const stop = (e: Event) => e.stopPropagation();

    return html`
      <div class="browse-item" @click=${() => this._onBrowseItem(item)}>
        <div class="browse-item-art">
          ${this._renderVisual(visual, "browse-art-vis", this._mediaTypeIcon(item.media_type))}
        </div>
        <div class="browse-item-info">
          <span class="browse-item-name">${name}</span>
          ${subtitle ? html`<span class="browse-item-sub">${subtitle}</span>` : nothing}
        </div>

        <!-- ⋮-Menü (wie LMS-Material): Jetzt spielen / Als Nächstes / Zur Warteschlange -->
        ${item.uri
          ? html`<button
              class="icon-btn item-more"
              title="Aktionen"
              @click=${(e: Event) => {
                stop(e);
                this._ctxItem = item;
              }}
            >
              <ha-icon icon="mdi:dots-vertical"></ha-icon>
            </button>`
          : nothing}
        ${isFolder || (isNav && !item.uri)
          ? html`<ha-icon class="browse-chevron" icon="mdi:chevron-right"></ha-icon>`
          : nothing}
      </div>
    `;
  }

  // --- Icon-/Bild-Auflösung (Provider-Logos, Player-Typ) ---

  private _normalizeMdi(name?: string | null): string | null {
    return normalizeMdi(name);
  }

  /** Provider-Domain → Logo-Visual, falls Manifest vorhanden. */
  private _domainVisual(domain?: string | null): Visual | null {
    if (!domain) return null;
    const m = this._manifests.get(domain);
    if (m?.icon_svg_monochrome) return { kind: "svg", svg: m.icon_svg_monochrome };
    const mdi = this._normalizeMdi(m?.icon);
    if (mdi) return { kind: "mdi", icon: mdi };
    return null;
  }

  /** Führendes Player-Typ-Icon (#1): Squeezebox-/Provider-Logo vs. Geräte-Icon. */
  private _playerVisual(p: Player): Visual {
    // 1. universal_player verdeckt das reale Gerät → über das (aktive) Ausgabe-Protokoll
    //    den echten Provider auflösen (C2). `protocol_domain` = z.B. "squeezelite"/"airplay".
    if (p.provider === "universal_player") {
      // "sendspin" ist MAs interner Transport, kein Gerätetyp → überspringen,
      // echtes Protokoll (squeezelite/airplay/cast/…) bevorzugen.
      const real = (d?: string | null) => !!d && d !== "sendspin";
      const protos = p.output_protocols ?? [];
      const activeDomain = protos.find(
        (o) => o.output_protocol_id === p.active_output_protocol,
      )?.protocol_domain;
      const domain = real(activeDomain)
        ? activeDomain
        : protos.map((o) => o.protocol_domain).find(real);
      const v = this._domainVisual(domain);
      if (v) return v;
    } else {
      // 2. Direkter Provider (squeezelite, sonos, cast, …) → dessen Logo
      const v = this._domainVisual(p.provider);
      if (v) return v;
    }
    // 2b. Fallback, falls output_protocols leer: AirPlay am Namen erkennen
    if (/airplay/i.test(this._playerName(p))) {
      return this._domainVisual("airplay") ?? { kind: "mdi", icon: "mdi:apple-airplay" };
    }
    // 3. player.icon (mdi, normalisiert), dann generisch
    const playerMdi = this._normalizeMdi(p.icon);
    if (playerMdi) return { kind: "mdi", icon: playerMdi };
    return { kind: "mdi", icon: "mdi:speaker" };
  }

  private _itemImage(item: BrowseItem): MediaItemImage | null {
    return pickItemImage(item);
  }

  /** Bild eines Browse-Items für Liste & Grid. isRoot → Provider-Logo erlaubt. */
  private _browseVisual(item: BrowseItem, isRoot: boolean): Visual {
    if (isRoot && item.media_type === "folder" && item.provider) {
      const v = this._domainVisual(item.provider);
      if (v) return v;
    }
    const ownUrl = this._imageUrl(this._itemImage(item));
    if (ownUrl) return { kind: "img", url: ownUrl };
    // Tracks/Radio ohne eigenes Cover erben das Cover des Albums/der Liste, in der sie liegen.
    const parentUrl =
      item.media_type !== "folder"
        ? this._imageUrl(this._browseStack[this._browseStack.length - 1]?.image)
        : null;
    if (parentUrl) return { kind: "img", url: parentUrl };
    return { kind: "mdi", icon: this._mediaTypeIcon(item.media_type) };
  }

  private _renderVisual(v: Visual, cls: string, fallbackIcon = "mdi:music") {
    // E6: unsafeSVG rendert das Provider-Logo-SVG inline. Quelle ist ausschließlich der
    // eigene, vertrauenswürdige MA-Server (providers/manifests) — bewusste Entscheidung.
    if (v.kind === "svg") return html`<span class="${cls} vis-svg">${unsafeSVG(v.svg)}</span>`;
    if (v.kind === "img") {
      // Nicht ladbare Bilder (z. B. HA-Brands-URLs ohne Auth → 403) → Ersatz-Icon.
      const icon = HaMassCard._brandIcon(v.url);
      if (icon || this._brokenImgs.has(v.url))
        return html`<ha-icon class="${cls}" icon=${icon ?? fallbackIcon}></ha-icon>`;
      return html`<img
        class="${cls}"
        src=${v.url}
        alt=""
        loading="lazy"
        @error=${() => this._markBroken(v.url)}
      />`;
    }
    return html`<ha-icon class="${cls}" icon=${v.icon}></ha-icon>`;
  }

  private _markBroken(url: string): void {
    if (this._brokenImgs.has(url)) return;
    this._brokenImgs = new Set(this._brokenImgs).add(url);
  }

  /**
   * `/api/brands/integration/<domain>/…` (HA-Medienquellen wie Camera, TTS) ist ohne HA-Auth-Token
   * nicht ladbar (403) → direkt ein passendes mdi-Icon verwenden statt ein kaputtes Bild zu zeigen.
   */
  private static _brandIcon(url: string): string | null {
    const m = /\/api\/brands\/integration\/([^/]+)\//.exec(url);
    if (!m) return null;
    return (
      {
        camera: "mdi:video",
        image: "mdi:image",
        image_upload: "mdi:image-plus",
        media_source: "mdi:folder-multiple-image",
        tts: "mdi:speaker-message",
        ai_task: "mdi:creation",
        spotify: "mdi:spotify",
        radio_browser: "mdi:radio",
        dlna_dms: "mdi:server-network",
      }[m[1]] ?? "mdi:puzzle"
    );
  }

  private _smartLayout(): BrowseLayout {
    // Suchtreffer mischen Typen → Liste (mit Typ-Label) ist lesbarer als ein Raster.
    if (this._inGlobalSearch) return "list";
    return smartBrowseLayout(this._browseItems);
  }

  private static readonly _TYPE_LABELS: Record<string, string> = {
    artist: "Künstler",
    album: "Album",
    track: "Titel",
    playlist: "Playlist",
    radio: "Radio",
    podcast: "Podcast",
    audiobook: "Hörbuch",
  };

  private get _browseLayout(): BrowseLayout {
    return this._browseViewOverride ?? this._smartLayout();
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
        search: "mdi:magnify",
      }[mediaType] ?? "mdi:music"
    );
  }

  // --- Tab Bar (LMS-Material-style) ---
  // Immer das gefüllte Icon — aktiv/inaktiv nur per CSS-Opacity.
  // *-outline Varianten sind in HA's MDI-Set nicht zuverlässig vorhanden.

  private _renderTabBar() {
    const tabs: { id: Tab; label: string; icon: string }[] = [
      { id: "browse", label: "Durchsuchen", icon: "mdi:music-box-multiple" },
      { id: "playing", label: "Wiedergabe", icon: "mdi:music-note" },
      // Queue-Tab nur, wenn der gewählte Player eine volle Warteschlange hat (Degradations-UX).
      ...(this._queueAvailable
        ? [{ id: "queue" as Tab, label: "Warteschlange", icon: "mdi:playlist-music" }]
        : []),
    ];
    return html`
      <div class="tab-bar">
        ${tabs.map((t) => {
          const isActive = this._effectiveTab === t.id;
          return html`
            <button
              class="tab-btn ${isActive ? "active-nav" : "inactive-nav"}"
              @click=${() => this._onTabClick(t.id)}
            >
              <span class="pill"><ha-icon icon=${t.icon}></ha-icon></span>
              <span class="tab-label">${t.label}</span>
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

  private get _httpBase(): string {
    return httpBaseFromWsUrl(this.config?.url);
  }

  private _imageUrl(img?: MediaItemImage | null, size = 256): string | null {
    return buildImageUrl(img, this._httpBase, size);
  }

  private _artistLine(item: QueueItem | null | undefined): string {
    const artists = item?.media_item?.artists;
    if (artists?.length)
      return artists
        .map((a) => a.name)
        .filter(Boolean)
        .join(", ");
    return "";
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

  static styles = cardStyles;
}

declare global {
  interface HTMLElementTagNameMap {
    "ha-mass-card": HaMassCard;
  }
  interface Window {
    customCards?: Array<{
      type: string;
      name: string;
      description?: string;
      preview?: boolean;
      documentationURL?: string;
    }>;
  }
}

// Im „Karte hinzufügen"-Picker registrieren — ohne das ist die Card nur per YAML einbindbar.
window.customCards = window.customCards ?? [];
window.customCards.push({
  type: "ha-mass-card",
  name: "Music Assistant Card",
  description:
    "Player, Queue & Browse direkt vom Music-Assistant-Server (Now Playing, Gruppieren, Warteschlange).",
  preview: false,
  documentationURL: "https://github.com/x-ingo/ha-mass-card",
});

// Versions-Banner in der Konsole — so lässt sich prüfen, welcher Build geladen ist
// (wichtig wegen aggressivem Caching der HA-App, siehe README → Cache-Busting).
console.info(
  `%c ha-mass-card %c v${CARD_VERSION} `,
  "color:#fff;background:#03a9f4;border-radius:3px 0 0 3px;padding:2px 4px",
  "color:#fff;background:#555;border-radius:0 3px 3px 0;padding:2px 4px",
);
