// LmsHaBackend: steuert `media_player`-Entities (typisch LMS/squeezebox) ausschließlich über
// das `hass`-Objekt — keine zweite Direkt-Verbindung. Mappt HA-State → die kanonischen
// MA-DTOs (Player/PlayerQueue/QueueItem), damit die Card-Render-Logik unverändert bleibt.
//
// Phase 2 (dieser Stand): Core = Player-Liste (namespaced), Now-Playing, Transport, Volume,
// Power, Shuffle/Repeat; State kommt aus `hass`. Gruppieren (Phase 3), Browse/Spotify-App
// (Phase 4) und volle Queue (Phase 5) sind hier bewusst noch nicht implementiert.

import type { Backend, BackendEvent, PlayMediaOption } from "./types.js";
import type {
  BrowseItem,
  HassEntityState,
  HomeAssistant,
  MediaItemImage,
  PlaybackState,
  Player,
  PlayerQueue,
  ProviderManifest,
  QueueItem,
  RepeatMode,
} from "../mass/types.js";

/** Namespace-Präfix der LMS-Player-IDs → global eindeutig, Routing per Präfix-Lookup. */
export const LMS_PREFIX = "lms-ha:";

export const nsId = (entityId: string): string => `${LMS_PREFIX}${entityId}`;
export const entityIdOf = (id: string): string =>
  id.startsWith(LMS_PREFIX) ? id.slice(LMS_PREFIX.length) : id;

// --- Browse: media_content_id + media_content_type opak in EINEN path/uri-String kodieren ---
// Die UI behandelt path/uri als undurchsichtig; nur das LmsHaBackend (de)kodiert. Der Marker
// erlaubt der Registry, einen LMS-Browse-Pfad sicher von einem MA-Pfad zu unterscheiden.
const LMS_MEDIA_MARKER = "lmsmedia:";

/** Poll-Intervall für die volle Queue des aktiven LMS-Players (query_result wird nur durch
 *  unsere call_query-Aufrufe aktualisiert → ohne Poll bliebe der current-Marker stehen). */
const QUEUE_POLL_MS = 5000;
/** LMS-status-Tags: a=artist, c=coverid, d=duration, g=genre, K=artwork_url, l=album, N/u/x/J = remote-Infos. */
const STATUS_TAGS = "tags:acdgKlNuxJ";

export function encodeMedia(contentType: string, contentId: string): string {
  return LMS_MEDIA_MARKER + JSON.stringify([contentType, contentId]);
}

export function decodeMedia(
  path: string | undefined,
): { contentType: string; contentId: string } | null {
  if (!path || !path.startsWith(LMS_MEDIA_MARKER)) return null;
  try {
    const [contentType, contentId] = JSON.parse(path.slice(LMS_MEDIA_MARKER.length));
    return { contentType: String(contentType), contentId: String(contentId) };
  } catch {
    return null;
  }
}

/** Erkennt einen LMS-kodierten Browse-Pfad (für das Routing in der Registry). */
export const isLmsMediaPath = (path: string | undefined): boolean =>
  !!path && path.startsWith(LMS_MEDIA_MARKER);

/** HA `BrowseMedia`-Objekt (Ausschnitt) aus `media_player/browse_media`. */
export interface HaBrowseMedia {
  title: string;
  media_class?: string;
  media_content_type: string;
  media_content_id: string;
  can_play?: boolean;
  can_expand?: boolean;
  thumbnail?: string | null;
  children?: HaBrowseMedia[];
}

/** Navigierbarer Container-Typ (NAV_TYPES der Card) aus der HA-media_class. */
function navTypeFor(cls: string | undefined): string {
  switch (cls) {
    case "artist":
    case "contributing_artist":
    case "composer":
      return "artist";
    case "playlist":
      return "playlist";
    case "podcast":
      return "podcast";
    case "album":
      return "album";
    default:
      // Generischer navigierbarer + abspielbarer Container → wie Album (Grid-Kachel + Play).
      return "album";
  }
}

/** Spielbarer Blatt-Typ (Track vs. Radio/Stream). */
function leafTypeFor(cls: string | undefined): string {
  return cls === "channel" || cls === "url" ? "radio" : "track";
}

/**
 * HA `BrowseMedia`-Kind → BrowseItem. Mapping-Logik (rein, testbar):
 * - expandierbar + spielbar → NAV-Typ, `uri` gesetzt (navigiert per Klick, Play-Buttons).
 * - nur expandierbar       → "folder", `path` gesetzt (navigiert, keine Play-Buttons).
 * - nur spielbar           → "track"/"radio", `uri` gesetzt (Klick spielt sofort).
 * - keins von beiden       → null (überspringen).
 */
export function mapBrowseChild(c: HaBrowseMedia, origin: string): BrowseItem | null {
  const expandable = !!c.can_expand;
  const playable = !!c.can_play;
  if (!expandable && !playable) return null;

  const encoded = encodeMedia(c.media_content_type, c.media_content_id);
  const thumb = absolutePicture(c.thumbnail, origin);
  const image: MediaItemImage | undefined = thumb
    ? { type: "thumb", path: thumb, provider: "", remotely_accessible: true }
    : undefined;

  let mediaType: string;
  if (expandable && playable) mediaType = navTypeFor(c.media_class);
  else if (expandable) mediaType = "folder";
  else mediaType = leafTypeFor(c.media_class);

  const item: BrowseItem = { media_type: mediaType, item_id: c.media_content_id, name: c.title, image };
  if (mediaType === "folder") item.path = encoded;
  else item.uri = encoded;
  return item;
}

/**
 * HA `MediaPlayerEntityFeature`-Bitmaske → unsere PlayerFeature-Strings.
 * Nur die Phase-2-relevanten Features werden abgebildet; GROUPING (set_members) und
 * MEDIA_ENQUEUE folgen in Phase 3/4.
 */
const HA_FEATURE = {
  TURN_ON: 128,
  TURN_OFF: 256,
  VOLUME_SET: 4,
  VOLUME_MUTE: 8,
  GROUPING: 524288,
} as const;

export function featuresFromBitmask(mask: number): string[] {
  const f: string[] = [];
  if (mask & HA_FEATURE.TURN_ON && mask & HA_FEATURE.TURN_OFF) f.push("power");
  if (mask & HA_FEATURE.VOLUME_SET) f.push("volume_set");
  if (mask & HA_FEATURE.VOLUME_MUTE) f.push("volume_mute");
  if (mask & HA_FEATURE.GROUPING) f.push("set_members");
  // Phase 4: MEDIA_ENQUEUE (2097152) → "enqueue"
  return f;
}

/** HA-`state` → kanonischer PlaybackState (off/idle/unavailable → "idle"). */
export function mapPlaybackState(state: string): PlaybackState {
  switch (state) {
    case "playing":
      return "playing";
    case "paused":
      return "paused";
    case "buffering":
      return "buffering";
    default:
      return "idle";
  }
}

/** HA `repeat`-Attribut → RepeatMode. */
function mapRepeat(repeat: unknown): RepeatMode {
  return repeat === "one" || repeat === "all" ? repeat : "off";
}

/** Relatives `entity_picture` (/api/…) gegen den HA-Origin absolut machen. */
function absolutePicture(entityPicture: unknown, origin: string): string | null {
  if (typeof entityPicture !== "string" || !entityPicture) return null;
  return entityPicture.startsWith("http") ? entityPicture : `${origin}${entityPicture}`;
}

const num = (v: unknown): number | null => (typeof v === "number" && !Number.isNaN(v) ? v : null);

/**
 * HassEntityState → kanonischer Player (player_id namespaced).
 * `peerEntityIds` = alle getrackten LMS-Entities (für `can_group_with`; alle squeezebox-Player
 * am selben Server sind untereinander gruppierbar, siehe Phase-0-Befund).
 */
export function mapHaPlayer(
  st: HassEntityState,
  peerEntityIds: string[] = [],
  queueCapable = false,
): Player {
  const a = st.attributes;
  const features = featuresFromBitmask(num(a["supported_features"]) ?? 0);
  if (queueCapable) features.push("queue"); // volle Queue (squeezebox.call_query) verfügbar
  const hasPower = features.includes("power");
  const vol = num(a["volume_level"]);

  // HA `group_members` listet ALLE Mitglieder inkl. self; das Card-Modell will die ANDEREN.
  const rawMembers = Array.isArray(a["group_members"]) ? (a["group_members"] as string[]) : [];
  const groupMembers = rawMembers.filter((id) => id !== st.entity_id).map(nsId);
  const canGroupWith = peerEntityIds.filter((id) => id !== st.entity_id).map(nsId);

  return {
    player_id: nsId(st.entity_id),
    name: (a["friendly_name"] as string) ?? st.entity_id,
    display_name: (a["friendly_name"] as string) ?? st.entity_id,
    icon: typeof a["icon"] === "string" ? (a["icon"] as string) : undefined,
    type: "player",
    provider: "squeezebox",
    available: st.state !== "unavailable",
    powered: hasPower ? st.state !== "off" : null,
    volume_level: vol === null ? null : Math.round(vol * 100),
    volume_muted: typeof a["is_volume_muted"] === "boolean" ? (a["is_volume_muted"] as boolean) : null,
    playback_state: mapPlaybackState(st.state),
    active_source: null,
    supported_features: features,
    group_members: groupMembers,
    can_group_with: canGroupWith,
    synced_to: null,
  };
}

/**
 * HassEntityState → PlayerQueue (treibt den Playing-Tab). Volle Queue-Items folgen in Phase 5;
 * hier nur das aktuell laufende Stück (current_item) aus den `media_*`-Attributen.
 */
export function mapHaQueue(st: HassEntityState, origin: string): PlayerQueue {
  const a = st.attributes;
  const state = mapPlaybackState(st.state);
  const pic = absolutePicture(a["entity_picture"], origin);
  const image: MediaItemImage | undefined = pic
    ? { type: "thumb", path: pic, provider: "", remotely_accessible: true }
    : undefined;

  const title = a["media_title"] as string | undefined;
  const artist = a["media_artist"] as string | undefined;
  const album = a["media_album_name"] as string | undefined;
  const duration = num(a["media_duration"]);

  const currentItem: QueueItem | null = title
    ? {
        queue_id: nsId(st.entity_id),
        queue_item_id: "current",
        name: title,
        duration,
        media_item: {
          name: title,
          artists: artist
            ? [{ item_id: "", provider: "squeezebox", name: artist, media_type: "artist" }]
            : undefined,
          album: album
            ? { item_id: "", provider: "squeezebox", name: album, media_type: "album" }
            : undefined,
          image,
          media_type: "track",
        },
        image,
      }
    : null;

  // elapsed gegen `media_position_updated_at` hochrechnen, damit der Fortschritt nicht
  // hinter der Realität zurückbleibt (HA aktualisiert media_position nur sprunghaft).
  const pos = num(a["media_position"]) ?? 0;
  const posUpdated = Date.parse(String(a["media_position_updated_at"] ?? "")) || Date.now();
  const elapsed = state === "playing" ? pos + (Date.now() - posUpdated) / 1000 : pos;

  // Volle Queue (Phase 5) liegt im State-Attribut `query_result` (via squeezebox.call_query).
  // Hier nur Länge + aktueller Index für den Queue-Tab; die Items selbst liefert getQueueItems.
  const qr = a["query_result"] as Record<string, unknown> | undefined;
  const loop = Array.isArray(qr?.["playlist_loop"]) ? (qr!["playlist_loop"] as unknown[]) : null;
  const ciRaw = qr?.["playlist_cur_index"];
  const currentIndex = loop && ciRaw != null && ciRaw !== "" ? Number(ciRaw) : null;

  return {
    queue_id: nsId(st.entity_id),
    active: true,
    display_name: (a["friendly_name"] as string) ?? st.entity_id,
    available: st.state !== "unavailable",
    items: loop?.length ?? 0,
    shuffle_enabled: a["shuffle"] === true,
    repeat_mode: mapRepeat(a["repeat"]),
    current_index: currentIndex,
    elapsed_time: elapsed,
    elapsed_time_last_updated: Date.now() / 1000,
    playback_speed: 1,
    state,
    current_item: currentItem,
    next_item: null,
  };
}

/**
 * `query_result.playlist_loop` (aus squeezebox.call_query status) → QueueItem[] + current_index.
 * `queue_item_id` = die 0-basierte Listenposition (= LMS playlist index) — die Card reicht sie
 * für move/delete/index wieder durch. Cover entfällt: die Queue-Liste zeigt keine Bilder.
 */
export function parseQueueLoop(
  queryResult: unknown,
  entityId: string,
): { items: QueueItem[]; currentIndex: number | null } {
  const qr = queryResult as Record<string, unknown> | undefined;
  const loop = Array.isArray(qr?.["playlist_loop"])
    ? (qr!["playlist_loop"] as Record<string, unknown>[])
    : null;
  if (!loop) return { items: [], currentIndex: null };

  const qid = nsId(entityId);
  const items: QueueItem[] = loop.map((row, idx) => {
    const title = (row["title"] as string) || (row["url"] as string) || "—";
    const artist = row["artist"] as string | undefined;
    const album = row["album"] as string | undefined;
    const dur = row["duration"];
    const duration =
      typeof dur === "number" ? dur : typeof dur === "string" ? parseFloat(dur) || null : null;
    return {
      queue_id: qid,
      queue_item_id: String(idx),
      name: title,
      duration,
      media_item: {
        name: title,
        artists: artist
          ? [{ item_id: "", provider: "squeezebox", name: artist, media_type: "artist" }]
          : undefined,
        album: album
          ? { item_id: "", provider: "squeezebox", name: album, media_type: "album" }
          : undefined,
        media_type: "track",
      },
    };
  });
  const ciRaw = qr?.["playlist_cur_index"];
  const currentIndex = ciRaw != null && ciRaw !== "" ? Number(ciRaw) : null;
  return { items, currentIndex };
}

/** Kompakte Signatur der gemappten Felder — nur echte Änderungen lösen Refreshes aus. */
export function entitySignature(st: HassEntityState | undefined): string {
  if (!st) return "∅";
  const a = st.attributes;
  return [
    st.state,
    a["volume_level"],
    a["is_volume_muted"],
    a["shuffle"],
    a["repeat"],
    a["media_title"],
    a["media_artist"],
    a["media_album_name"],
    a["media_duration"],
    a["media_position"],
    a["media_position_updated_at"],
    a["entity_picture"],
    a["supported_features"],
    Array.isArray(a["group_members"]) ? (a["group_members"] as string[]).join(",") : "",
    queueDiscriminator(a["query_result"]),
  ].join("|");
}

/** Billiger Diskriminator für die Queue: ändert sich bei jeder Playlist-Modifikation
 *  (playlist_timestamp) und bei Track-Wechsel (cur_index) — ohne die ganze Liste zu stringifizieren. */
function queueDiscriminator(queryResult: unknown): string {
  const qr = queryResult as Record<string, unknown> | undefined;
  if (!qr) return "";
  const len = Array.isArray(qr["playlist_loop"]) ? (qr["playlist_loop"] as unknown[]).length : 0;
  return `${qr["playlist_timestamp"]}:${qr["playlist_cur_index"]}:${len}`;
}

export class LmsHaBackend implements Backend {
  onStateChange?: () => void;

  private _hass: HomeAssistant | undefined;
  private entityIds: string[];
  private handlers: ((event: BackendEvent) => void)[] = [];
  private _signatures = new Map<string, string>();
  private _wasConnected = false;
  private _origin: string;
  /** Entity, die für Browse (media_player/browse_media) genutzt wird — Library ist serverweit. */
  private _activeEntityId: string | null = null;
  /** Poll-Timer für die volle Queue des aktiven LMS-Players. */
  private _queuePollTimer?: ReturnType<typeof setInterval>;

  constructor(entityIds: string[], origin?: string) {
    this.entityIds = entityIds;
    this._origin =
      origin ?? (typeof location !== "undefined" ? location.origin : "");
  }

  // --- Lifecycle ---

  // Es gibt keine eigene Verbindung — der Browser ist über HA bereits authentifiziert.
  // „Verbunden" = ein `hass` mit States liegt vor.
  async connect(): Promise<void> {
    if (this._hass) this._markConnected();
  }

  disconnect(): void {
    this._stopQueuePoll();
    this.handlers = [];
    this._signatures.clear();
    this._wasConnected = false;
    this._hass = undefined;
    this._activeEntityId = null;
  }

  get connected(): boolean {
    return !!this._hass?.states;
  }
  get authFailed(): boolean {
    return false; // Auth läuft über HA — kann hier nicht fehlschlagen.
  }
  get lastError(): string | null {
    return null;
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

  private _markConnected(): void {
    if (this._wasConnected) return;
    this._wasConnected = true;
    this.onStateChange?.();
  }

  /** Vom Card auf jede `hass`-Änderung gerufen. Diff der getrackten Entities → Events. */
  updateHass(hass: HomeAssistant | undefined): void {
    this._hass = hass;
    if (!hass?.states) return;
    const first = !this._wasConnected;
    this._markConnected();

    let changed = false;
    for (const entityId of this.entityIds) {
      const sig = entitySignature(hass.states[entityId]);
      if (this._signatures.get(entityId) !== sig) {
        this._signatures.set(entityId, sig);
        changed = true;
      }
    }
    // Beim ersten Mal löst _markConnected() bereits das initiale Laden aus (onStateChange).
    if (changed && !first) {
      this._emit({ kind: "players" });
      this._emit({ kind: "queues" });
    }
  }

  /**
   * Merkt sich die LMS-Entity des gewählten Players (für Browse) und steuert den Queue-Poll:
   * Wechsel auf einen LMS-Player → sofort frische Queue anstoßen + 5-s-Poll starten; Wechsel
   * weg (MA/null) → Poll stoppen. MA-IDs ergeben `null`. Bei gleicher Entity passiert nichts.
   */
  setActivePlayer(playerId: string | null): void {
    const entityId = playerId?.startsWith(LMS_PREFIX) ? entityIdOf(playerId) : null;
    if (entityId === this._activeEntityId) return;
    this._activeEntityId = entityId;
    this._stopQueuePoll();
    // Queue nur für squeezebox-Entities anstoßen/pollen — generische media_player kennen
    // call_query nicht (sonst Service-Fehler), und ihr Queue-Tab ist ohnehin ausgeblendet.
    if (entityId && this._queueCapable(entityId)) {
      this._requestQueue(entityId);
      this._queuePollTimer = setInterval(() => this._requestQueue(entityId), QUEUE_POLL_MS);
    }
  }

  private _stopQueuePoll(): void {
    if (this._queuePollTimer) {
      clearInterval(this._queuePollTimer);
      this._queuePollTimer = undefined;
    }
  }

  /** Frische volle Queue anstoßen — Ergebnis landet asynchron im Attribut `query_result`. */
  private _requestQueue(entityId: string): void {
    this._sqz(entityId, "call_query", "status", ["0", "999", STATUS_TAGS]);
  }

  // --- Daten ---

  private _states(): HassEntityState[] {
    const states = this._hass?.states;
    if (!states) return [];
    return this.entityIds
      .map((id) => states[id])
      .filter((st): st is HassEntityState => !!st && st.state !== "unavailable");
  }

  async getPlayers(): Promise<Player[]> {
    return this._states().map((st) =>
      mapHaPlayer(st, this.entityIds, this._queueCapable(st.entity_id)),
    );
  }

  /**
   * Volle Queue nur für echte squeezebox-Entities (call_query/call_method). Erkennung per
   * Entity-Plattform; ist die Registry-Info nicht da, Fallback auf globale Service-Existenz.
   */
  private _queueCapable(entityId: string): boolean {
    const platform = this._hass?.entities?.[entityId]?.platform;
    if (platform) return platform === "squeezebox";
    return !!this._hass?.services?.["squeezebox"]?.["call_query"];
  }

  async getQueues(): Promise<PlayerQueue[]> {
    return this._states().map((st) => mapHaQueue(st, this._origin));
  }

  // Reiner Lesezugriff auf das (asynchron via call_query befüllte) Attribut `query_result`.
  // Bewusst KEIN call_query hier — das würde mit dem queue-items-Event eine Schleife bilden.
  // Frische Daten stößt setActivePlayer / der Poll / eine Queue-Änderung an.
  async getQueueItems(playerId: string): Promise<QueueItem[]> {
    const entityId = entityIdOf(playerId);
    const qr = this._hass?.states?.[entityId]?.attributes["query_result"];
    return parseQueueLoop(qr, entityId).items;
  }

  // MA-spezifisch (Provider-Logos) — für LMS irrelevant.
  async getProviderManifests(): Promise<ProviderManifest[]> {
    return [];
  }

  /** Entity für Browse: gewählter LMS-Player, sonst erste verfügbare (Library ist serverweit). */
  private _browseEntityId(): string | null {
    const states = this._hass?.states;
    if (!states) return null;
    if (this._activeEntityId && states[this._activeEntityId]) return this._activeEntityId;
    return this._states()[0]?.entity_id ?? null;
  }

  // Browse über die HA-WS (media_player/browse_media). Wurzel = ohne content_id/-type →
  // Favorites/Apps/Radios + Library; Apps enthalten u.a. die LMS-Spotify-App "Spotty".
  // (Paging > browse_limit/1000 wird hier noch nicht behandelt — Residuum aus Phase 0 §R3.)
  async browse(path?: string): Promise<BrowseItem[]> {
    const entityId = this._browseEntityId();
    if (!entityId) return [];
    const m = decodeMedia(path);
    const msg: Record<string, unknown> = { type: "media_player/browse_media", entity_id: entityId };
    if (m) {
      msg.media_content_id = m.contentId;
      msg.media_content_type = m.contentType;
    }
    const res = await this._ws<HaBrowseMedia>(msg);
    return (res?.children ?? [])
      .map((c) => mapBrowseChild(c, this._origin))
      .filter((i): i is BrowseItem => i !== null);
  }

  // --- Service-Aufrufe (alle über hass) ---

  private _call(service: string, data: Record<string, unknown> = {}): Promise<void> {
    const hass = this._hass;
    if (!hass?.callService) return Promise.resolve();
    return hass.callService("media_player", service, data).then(() => undefined);
  }

  private _ws<T>(msg: Record<string, unknown>): Promise<T> {
    const hass = this._hass;
    if (!hass?.callWS) return Promise.reject(new Error("hass.callWS nicht verfügbar"));
    return hass.callWS<T>(msg);
  }

  /** squeezebox.call_query (lesend, Ergebnis → query_result) bzw. call_method (schreibend). */
  private _sqz(
    entityId: string,
    service: "call_query" | "call_method",
    command: string,
    parameters: unknown[],
  ): Promise<void> {
    const hass = this._hass;
    if (!hass?.callService) return Promise.resolve();
    return hass
      .callService("squeezebox", service, { entity_id: entityId, command, parameters })
      .then(() => undefined);
  }

  private _entityData(id: string, extra: Record<string, unknown> = {}): Record<string, unknown> {
    return { entity_id: entityIdOf(id), ...extra };
  }

  // --- Transport / Wiedergabe ---

  playPause(id: string): Promise<void> {
    return this._call("media_play_pause", this._entityData(id));
  }
  next(id: string): Promise<void> {
    return this._call("media_next_track", this._entityData(id));
  }
  previous(id: string): Promise<void> {
    return this._call("media_previous_track", this._entityData(id));
  }
  seek(id: string, position: number): Promise<void> {
    return this._call("media_seek", this._entityData(id, { seek_position: position }));
  }
  setShuffle(id: string, enabled: boolean): Promise<void> {
    return this._call("shuffle_set", this._entityData(id, { shuffle: enabled }));
  }
  setRepeat(id: string, mode: RepeatMode): Promise<void> {
    return this._call("repeat_set", this._entityData(id, { repeat: mode }));
  }

  // "Ab hier abspielen": squeezebox.call_method playlist index <index>.
  async playIndex(playerId: string, index: number): Promise<void> {
    const entityId = entityIdOf(playerId);
    await this._sqz(entityId, "call_method", "playlist", ["index", String(index)]);
    this._requestQueue(entityId);
  }
  // media_player.play_media mit media_content_id/-type aus dem (kodierten) Browse-uri.
  // enqueue ∈ play|replace|next|add → 1:1 auf HAs MediaPlayerEnqueue.
  playMedia(id: string, uri: string, option: PlayMediaOption): Promise<void> {
    const m = decodeMedia(uri);
    if (!m) return Promise.reject(new Error("Ungültige LMS-Medien-ID."));
    return this._call("play_media", {
      entity_id: entityIdOf(id),
      media_content_id: m.contentId,
      media_content_type: m.contentType,
      enqueue: option,
    });
  }

  // --- Queue-Editing (squeezebox.call_method playlist …) ---
  // queue_item_id = Quell-Index (siehe parseQueueLoop); Ziel = Quelle + posShift.
  async moveQueueItem(playerId: string, itemId: string, posShift: number): Promise<void> {
    const entityId = entityIdOf(playerId);
    const from = Number(itemId);
    const to = from + posShift;
    await this._sqz(entityId, "call_method", "playlist", ["move", String(from), String(to)]);
    this._requestQueue(entityId);
  }
  async deleteQueueItem(playerId: string, itemId: string): Promise<void> {
    const entityId = entityIdOf(playerId);
    await this._sqz(entityId, "call_method", "playlist", ["delete", String(Number(itemId))]);
    this._requestQueue(entityId);
  }

  // --- Player ---

  setVolume(id: string, volume: number): Promise<void> {
    return this._call("volume_set", this._entityData(id, { volume_level: volume / 100 }));
  }
  setMuted(id: string, muted: boolean): Promise<void> {
    return this._call("volume_mute", this._entityData(id, { is_volume_muted: muted }));
  }
  setPower(id: string, on: boolean): Promise<void> {
    return this._call(on ? "turn_on" : "turn_off", this._entityData(id));
  }

  // --- Gruppieren ---
  // HA kennt nur join (Mitglieder zur Gruppe des Leaders hinzufügen) und unjoin (Player aus
  // seiner Gruppe lösen) — kein Delta-set_members wie MA. Daher: Entfernte einzeln unjoinen,
  // Hinzugefügte in einem join an den Ziel-Player (= Leader) hängen.
  async setMembers(targetPlayerId: string, add: string[], remove: string[]): Promise<void> {
    const calls: Promise<void>[] = [];
    for (const id of remove) calls.push(this._call("unjoin", { entity_id: entityIdOf(id) }));
    if (add.length) {
      calls.push(
        this._call("join", {
          entity_id: entityIdOf(targetPlayerId),
          group_members: add.map(entityIdOf),
        }),
      );
    }
    await Promise.all(calls);
  }
  ungroup(id: string): Promise<void> {
    return this._call("unjoin", this._entityData(id));
  }
}
