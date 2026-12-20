// BackendRegistry: bündelt mehrere Backends (MA-Direkt-WS + LMS-über-hass) hinter EINEM
// Backend-Interface. Die Card sieht nur dieses Aggregat. Aufgaben:
//  - Player-/Queue-/Manifest-Listen mergen (Union beider Quellen),
//  - player-bezogene Befehle anhand des Player-ID-Namespace an die richtige Quelle routen,
//  - Verbindungs-/Event-Signale der Sub-Backends nach außen weiterreichen.
// Cross-Backend-Operationen (z.B. MA-Player mit LMS-Player gruppieren) gibt es bewusst nicht.

import { LMS_PREFIX, isLmsMediaPath } from "./lms-ha-backend.js";
import type { Backend, BackendEvent, PlayMediaOption } from "./types.js";
import type {
  BrowseItem,
  HomeAssistant,
  Player,
  PlayerQueue,
  ProviderManifest,
  QueueItem,
  RepeatMode,
} from "../mass/types.js";

export class BackendRegistry implements Backend {
  onStateChange?: () => void;

  /** MA-Backend (Player-IDs ohne Präfix) und LMS-Backend (Präfix `lms-ha:`). */
  private ma?: Backend;
  private lms?: Backend;
  private handlers: ((event: BackendEvent) => void)[] = [];
  private _unsubs: (() => void)[] = [];
  /** Gewählter Player — bestimmt, welche Quelle den (globalen) Browse-Tab bedient. */
  private _activePlayerId: string | null = null;

  setMass(backend: Backend): void {
    this.ma = this._wire(backend);
  }
  setLms(backend: Backend): void {
    this.lms = this._wire(backend);
  }

  /** Verkabelt ein Sub-Backend: State- und Event-Signale nach außen durchreichen. */
  private _wire(backend: Backend): Backend {
    backend.onStateChange = () => this.onStateChange?.();
    this._unsubs.push(backend.onEvent((ev) => this._emit(ev)));
    return backend;
  }

  private get _all(): Backend[] {
    return [this.ma, this.lms].filter((b): b is Backend => !!b);
  }

  /** Routing rein über das Player-ID-Präfix. */
  private _route(id: string): Backend | undefined {
    return id.startsWith(LMS_PREFIX) ? this.lms : this.ma;
  }

  // --- Lifecycle ---

  async connect(): Promise<void> {
    const results = await Promise.allSettled(this._all.map((b) => b.connect()));
    // Mindestens eine Quelle verbunden → ok. Nur wenn ausnahmslos alles scheitert, hochreichen
    // (damit die Card einen Fehlerschirm zeigt). So blockiert ein totes MA nicht das LMS.
    if (!this.connected && results.every((r) => r.status === "rejected")) {
      throw new Error(this.lastError ?? "Verbindung fehlgeschlagen");
    }
  }

  disconnect(): void {
    for (const u of this._unsubs) u();
    this._unsubs = [];
    this.handlers = [];
    for (const b of this._all) b.disconnect();
    this.ma = undefined;
    this.lms = undefined;
  }

  get connected(): boolean {
    return this._all.some((b) => b.connected);
  }
  /** Nur final, wenn ALLE vorhandenen Quellen final gescheitert sind (LMS scheitert nie). */
  get authFailed(): boolean {
    const all = this._all;
    return all.length > 0 && all.every((b) => b.authFailed);
  }
  get lastError(): string | null {
    for (const b of this._all) if (b.lastError) return b.lastError;
    return null;
  }

  updateHass(hass: HomeAssistant | undefined): void {
    for (const b of this._all) b.updateHass?.(hass);
  }

  setActivePlayer(playerId: string | null): void {
    this._activePlayerId = playerId;
    for (const b of this._all) b.setActivePlayer?.(playerId);
  }

  onEvent(handler: (event: BackendEvent) => void): () => void {
    this.handlers.push(handler);
    return () => {
      this.handlers = this.handlers.filter((h) => h !== handler);
    };
  }

  private _emit(event: BackendEvent): void {
    for (const h of this.handlers) h(event);
  }

  // --- Daten (Merge beider Quellen) ---

  private async _merge<T>(pick: (b: Backend) => Promise<T[]>): Promise<T[]> {
    const results = await Promise.allSettled(this._all.map(pick));
    const out: T[] = [];
    for (const r of results) if (r.status === "fulfilled") out.push(...r.value);
    return out;
  }

  getPlayers(): Promise<Player[]> {
    return this._merge((b) => b.getPlayers());
  }
  getQueues(): Promise<PlayerQueue[]> {
    return this._merge((b) => b.getQueues());
  }
  getProviderManifests(): Promise<ProviderManifest[]> {
    return this._merge((b) => b.getProviderManifests());
  }

  getQueueItems(playerId: string): Promise<QueueItem[]> {
    return this._route(playerId)?.getQueueItems(playerId) ?? Promise.resolve([]);
  }

  // Browse-Routing: LMS-kodierte Pfade (tiefere Navigation) gehen an LMS; die Wurzel
  // (path leer) und MA-Pfade an die Quelle des gewählten Players, sonst MA bevorzugt.
  browse(path?: string): Promise<BrowseItem[]> {
    if (isLmsMediaPath(path)) return this.lms?.browse(path) ?? Promise.resolve([]);
    const activeIsLms = !!this._activePlayerId?.startsWith(LMS_PREFIX);
    const primary = activeIsLms ? (this.lms ?? this.ma) : (this.ma ?? this.lms);
    return primary?.browse(path) ?? Promise.resolve([]);
  }

  // F4: Play-URI eines Ordner-Containers — an die Quelle des Items (per Pfad-Präfix) routen.
  folderPlayUri(item: BrowseItem): string | undefined {
    const backend = isLmsMediaPath(item.path) ? this.lms : this.ma;
    return backend?.folderPlayUri?.(item);
  }

  // App-Suche — an die Quelle des Such-Knotens (per Pfad-Präfix) routen.
  search(searchPath: string, term: string): Promise<BrowseItem[]> {
    const backend = isLmsMediaPath(searchPath) ? this.lms : this.ma;
    return backend?.search?.(searchPath, term) ?? Promise.resolve([]);
  }

  // Globale Suche — nur über die Quelle des gewählten Players: deren Treffer-URIs muss dieser
  // Player auch abspielen können (MA-URIs auf einem LMS-Player gingen ins Leere).
  // Ausnahme: ein MA-Player, der nur über HA (ha_players) eingebunden ist — dann sucht MA, und
  // das LMS/HA-Backend spielt die rohe MA-URI per media_player.play_media.
  private get _activeBackend(): Backend | undefined {
    const id = this._activePlayerId;
    if (!id) return undefined;
    if (id.startsWith(LMS_PREFIX) && this.ma?.connected && this.lms?.isMassEntity?.(id)) {
      return this.ma;
    }
    return this._route(id);
  }

  canGlobalSearch(): boolean {
    const b = this._activeBackend;
    return !!b?.globalSearch && (b.canGlobalSearch?.() ?? true);
  }

  globalSearch(term: string): Promise<BrowseItem[]> {
    return this._activeBackend?.globalSearch?.(term) ?? Promise.resolve([]);
  }

  // Container-Inhalt — an die Quelle des Items (LMS-Pfade an LMS, alles andere an MA).
  containerItems(item: BrowseItem): Promise<BrowseItem[] | null> {
    const backend = isLmsMediaPath(item.path ?? item.uri) ? this.lms : this.ma;
    return backend?.containerItems?.(item) ?? Promise.resolve(null);
  }

  // --- Transport / Wiedergabe (per Player-ID geroutet) ---

  playPause(id: string): Promise<void> {
    return this._route(id)?.playPause(id) ?? Promise.resolve();
  }
  next(id: string): Promise<void> {
    return this._route(id)?.next(id) ?? Promise.resolve();
  }
  previous(id: string): Promise<void> {
    return this._route(id)?.previous(id) ?? Promise.resolve();
  }
  seek(id: string, position: number): Promise<void> {
    return this._route(id)?.seek(id, position) ?? Promise.resolve();
  }
  setShuffle(id: string, enabled: boolean): Promise<void> {
    return this._route(id)?.setShuffle(id, enabled) ?? Promise.resolve();
  }
  setRepeat(id: string, mode: RepeatMode): Promise<void> {
    return this._route(id)?.setRepeat(id, mode) ?? Promise.resolve();
  }
  playIndex(id: string, index: number): Promise<void> {
    return this._route(id)?.playIndex(id, index) ?? Promise.resolve();
  }
  playMedia(id: string, uri: string, option: PlayMediaOption): Promise<void> {
    return this._route(id)?.playMedia(id, uri, option) ?? Promise.resolve();
  }

  // --- Queue-Editing ---

  moveQueueItem(id: string, itemId: string, posShift: number): Promise<void> {
    return this._route(id)?.moveQueueItem(id, itemId, posShift) ?? Promise.resolve();
  }
  deleteQueueItem(id: string, itemId: string): Promise<void> {
    return this._route(id)?.deleteQueueItem(id, itemId) ?? Promise.resolve();
  }

  // --- Player ---

  setVolume(id: string, volume: number): Promise<void> {
    return this._route(id)?.setVolume(id, volume) ?? Promise.resolve();
  }
  setMuted(id: string, muted: boolean): Promise<void> {
    return this._route(id)?.setMuted(id, muted) ?? Promise.resolve();
  }
  setPower(id: string, on: boolean): Promise<void> {
    return this._route(id)?.setPower(id, on) ?? Promise.resolve();
  }
  setMembers(targetPlayerId: string, add: string[], remove: string[]): Promise<void> {
    return (
      this._route(targetPlayerId)?.setMembers(targetPlayerId, add, remove) ?? Promise.resolve()
    );
  }
  ungroup(id: string): Promise<void> {
    return this._route(id)?.ungroup(id) ?? Promise.resolve();
  }
}
