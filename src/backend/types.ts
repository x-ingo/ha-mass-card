// Backend-Abstraktion (Phase 1): Die UI spricht ausschließlich dieses Interface.
// Konkrete Backends liefern dieselben normalisierten DTOs (mass/types.ts = kanonisches
// Card-Modell): MassBackend = Music-Assistant-WebSocket; später LmsHaBackend = LMS über `hass`.

import type {
  BrowseItem,
  HomeAssistant,
  Player,
  PlayerQueue,
  ProviderManifest,
  QueueItem,
  RepeatMode,
} from "../mass/types.js";

/** Optionen für `playMedia` (entspricht MAs enqueue-Modi). */
export type PlayMediaOption = "play" | "replace" | "next" | "add";

/**
 * Normalisiertes Änderungs-Signal eines Backends. MA übersetzt seine WS-Events hierauf;
 * künftige Backends (LMS über HA) erzeugen dieselben Signale aus ihren State-Diffs.
 */
export type BackendEvent =
  | { kind: "players" }
  | { kind: "queues" }
  | { kind: "queue-items"; playerId: string }
  | { kind: "elapsed"; playerId: string; elapsed: number };

/**
 * Quelle/Steuerschnittstelle für Player. Die UI hängt nur an diesem Interface, nie an
 * einem konkreten Protokoll-Client.
 */
export interface Backend {
  // --- Lifecycle / Verbindung ---
  connect(): Promise<void>;
  disconnect(): void;
  readonly connected: boolean;
  /** Auth endgültig fehlgeschlagen (Token ungültig) → kein Reconnect-Loop. */
  readonly authFailed: boolean;
  readonly lastError: string | null;
  /** Wird bei Verbindungs-/Auth-Zustandswechsel gerufen. */
  onStateChange?: () => void;
  /** Normalisierte Änderungs-Events abonnieren; Rückgabe = Unsubscribe. */
  onEvent(handler: (event: BackendEvent) => void): () => void;
  /**
   * Aktuelles `hass`-Objekt nachreichen. MA ignoriert das (Direkt-WS); Backends, die über
   * `hass` arbeiten (LmsHaBackend), leiten daraus State ab und emittieren BackendEvents.
   */
  updateHass?(hass: HomeAssistant | undefined): void;
  /**
   * Aktuell gewählten Player mitteilen. Relevant für `browse` (Wurzel): die Registry routet
   * den Browse-Tab an die Quelle des gewählten Players; das LMS-Backend wählt damit die
   * Entity für `media_player/browse_media`. MA ignoriert es.
   */
  setActivePlayer?(playerId: string | null): void;

  // --- Daten ---
  getPlayers(): Promise<Player[]>;
  getQueues(): Promise<PlayerQueue[]>;
  getQueueItems(playerId: string): Promise<QueueItem[]>;
  getProviderManifests(): Promise<ProviderManifest[]>;
  browse(path?: string): Promise<BrowseItem[]>;
  /**
   * Abspielbare URI für einen Ordner-Container, falls das Backend ihn als Ganzes abspielen kann
   * (LMS: der encodierte Pfad ist auch ein gültiges `play_media`-Ziel — auch bei `can_play=false`,
   * z. B. Spotty-Playlists). MA-Ordner sind nicht als Einheit abspielbar → undefined.
   */
  folderPlayUri?(item: BrowseItem): string | undefined;
  /**
   * Suche im App-Kontext (LMS-Plugin wie Spotty): `searchPath` ist der Pfad des Such-Knotens
   * (media_type "search"), `term` der Suchbegriff. Liefert Treffer als BrowseItem[]. Backends
   * ohne App-Suche implementieren das nicht.
   */
  search?(searchPath: string, term: string): Promise<BrowseItem[]>;
  /**
   * Globale Suche über alle Quellen des Backends (MA: `music/search` über Bibliothek, Spotify,
   * RadioBrowser, …). Treffer kommen flach in fester Typ-Reihenfolge (Künstler, Alben, Titel,
   * Playlists, Radio, Podcasts, Hörbücher).
   */
  globalSearch?(term: string): Promise<BrowseItem[]>;
  /**
   * Player ist über HA eingebunden, gehört aber zu Music Assistant (Plattform
   * `music_assistant`) → die Registry nimmt für ihn die MA-Suche, abgespielt wird über HA.
   */
  isMassEntity?(playerId: string): boolean;
  /** Bietet die Quelle des aktuell gewählten Players eine globale Suche an? (Lupen-Knopf) */
  canGlobalSearch?(): boolean;
  /**
   * Inhalt eines Containers (Album → Titel, Künstler → Alben, Playlist → Titel, Podcast →
   * Folgen) direkt über die Item-API statt über `browse(uri)`. Nötig für Provider-Treffer
   * (z. B. Spotify aus der Suche): MAs `music/browse` kennt nur Ordnerpfade und antwortet auf
   * eine Item-URI mit „Invalid subpath". `null` = nicht zuständig → Card fällt auf browse zurück.
   */
  containerItems?(item: BrowseItem): Promise<BrowseItem[] | null>;

  // --- Transport / Wiedergabe ---
  playPause(playerId: string): Promise<void>;
  next(playerId: string): Promise<void>;
  previous(playerId: string): Promise<void>;
  seek(playerId: string, position: number): Promise<void>;
  setShuffle(playerId: string, enabled: boolean): Promise<void>;
  setRepeat(playerId: string, mode: RepeatMode): Promise<void>;
  playIndex(playerId: string, index: number): Promise<void>;
  playMedia(playerId: string, uri: string, option: PlayMediaOption): Promise<void>;

  // --- Queue-Editing ---
  moveQueueItem(playerId: string, itemId: string, posShift: number): Promise<void>;
  deleteQueueItem(playerId: string, itemId: string): Promise<void>;

  // --- Player ---
  setVolume(playerId: string, volume: number): Promise<void>;
  setMuted(playerId: string, muted: boolean): Promise<void>;
  setPower(playerId: string, on: boolean): Promise<void>;
  setMembers(targetPlayerId: string, add: string[], remove: string[]): Promise<void>;
  ungroup(playerId: string): Promise<void>;
}
