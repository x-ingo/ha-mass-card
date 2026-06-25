// Portiert aus music_assistant_models — nur die für Phase 1 benötigten Typen.

export type PlaybackState = "idle" | "playing" | "paused" | "buffering";
export type RepeatMode = "off" | "one" | "all";

export interface MediaItemImage {
  type: string;
  path: string;
  provider: string;
  remotely_accessible: boolean;
  /** Opaque Server-Image-ID → moderner Endpoint `/imageproxy/<proxy_id>?size=…`. */
  proxy_id?: string | null;
}

/** Ausgabe-Protokoll eines Players (Native, AirPlay, Chromecast …). */
export interface OutputProtocol {
  output_protocol_id: string; // "native" oder protocol-player_id
  name: string;
  protocol_domain: string; // z.B. "airplay", "squeezelite", "dlna"
}

export interface ItemMapping {
  item_id: string;
  provider: string;
  name: string;
  media_type: string;
}

export interface QueueItem {
  queue_id: string;
  queue_item_id: string;
  name: string;
  duration: number | null;
  media_item?: {
    name: string;
    artists?: ItemMapping[];
    album?: ItemMapping;
    image?: MediaItemImage;
    media_type: string;
  };
  image?: MediaItemImage;
}

export interface PlayerQueue {
  queue_id: string;
  active: boolean;
  display_name: string;
  available: boolean;
  items: number;
  shuffle_enabled: boolean;
  repeat_mode: RepeatMode;
  current_index: number | null;
  elapsed_time: number;
  elapsed_time_last_updated: number;
  playback_speed: number;
  state: PlaybackState;
  current_item: QueueItem | null;
  next_item: QueueItem | null;
}

/** Player-Features, die wir abfragen (Subset von music_assistant PlayerFeature). */
export const PlayerFeature = {
  POWER: "power",
  VOLUME_SET: "volume_set",
  VOLUME_MUTE: "volume_mute",
  SET_MEMBERS: "set_members",
  SELECT_SOURCE: "select_source",
  ENQUEUE: "enqueue",
  /** Synthetisch (nicht von MA): Player bietet eine vollständige, editierbare Warteschlange.
   *  MA immer; LMS nur bei squeezebox-Entities. Steuert die Sichtbarkeit des Queue-Tabs. */
  QUEUE: "queue",
} as const;

export type PlayerType = "player" | "group" | "stereo_pair" | "sync_group";

/** Provider-Manifest (aus `providers/manifests`) — liefert Marken-Logos generisch mit. */
export interface ProviderManifest {
  type?: string;
  domain: string;
  name: string;
  /** mdi-Icon-Name (Fallback), z.B. "harddisk", "cast". */
  icon?: string | null;
  /** vollständiges SVG-Logo (XML-String), farbig. */
  icon_svg?: string | null;
  icon_svg_dark?: string | null;
  /** einfärbbares (monochromes) SVG-Logo. */
  icon_svg_monochrome?: string | null;
}

export interface Player {
  player_id: string;
  name: string;
  display_name?: string;
  /** per-Player mdi-Icon-Name (von MA gerätegerecht vorbelegt). */
  icon?: string;
  type?: PlayerType;
  provider?: string;
  available: boolean;
  /** null wenn der Player das POWER-Feature nicht unterstützt ODER aktuell aus/unbekannt. */
  powered: boolean | null;
  volume_level: number | null;
  volume_muted?: boolean | null;
  playback_state: PlaybackState;
  active_source: string | null;
  active_group?: string | null;
  /** Liste der unterstützten Features (z.B. "power", "set_members", "volume_mute"). */
  supported_features: string[];
  /** Mitglieder, wenn dieser Player Sync-/Gruppen-Leader ist. */
  group_members: string[];
  static_group_members?: string[];
  /** Player-IDs, mit denen dieser Player gruppiert werden kann (nicht zwingend all-to-all!). */
  can_group_with: string[];
  /** gesetzt, wenn dieser Player auf einen anderen synchronisiert ist (= Mitglied, nicht Leader). */
  synced_to: string | null;
  /** Ausgabe-Wege (für universal_player: verrät das reale Protokoll, z.B. squeezelite/airplay). */
  output_protocols?: OutputProtocol[];
  active_output_protocol?: string | null;
}

// WebSocket message types

export interface CommandMessage {
  message_id: string;
  command: string;
  args?: Record<string, unknown>;
}

export interface ServerInfoMessage {
  server_id: string;
  server_version: string;
  schema_version: number;
  min_supported_schema_version: number;
  base_url: string;
  homeassistant_addon: boolean;
  onboarding_done: boolean;
}

export interface SuccessResultMessage {
  message_id: string;
  result: unknown;
}

export interface ErrorResultMessage {
  message_id: string;
  error_code: number;
  details: string;
}

export interface MassEvent {
  event: string;
  object_id: string | null;
  data: unknown;
}

export type IncomingMessage =
  | ({ type: "server_info" } & ServerInfoMessage)
  | ({ type: "result"; success: true } & SuccessResultMessage)
  | ({ type: "result"; success: false } & ErrorResultMessage)
  | ({ type: "event" } & MassEvent);

export interface BrowseItem {
  media_type: string; // "folder" | "artist" | "album" | "track" | "playlist" | "radio" | ...
  item_id: string;
  name: string;
  uri?: string;
  path?: string; // nur bei Folder
  provider?: string; // Provider-Domain (bei Wurzel-Ordnern = Provider, für Logo-Join)
  /** Cover/Artwork liegt bei MediaItems hier (top-level image fehlt meist). */
  metadata?: { images?: MediaItemImage[] };
  image?: MediaItemImage; // Fallback (z.B. bei flachen Queue-Items)
  is_playable?: boolean;
}

export interface CardConfig {
  type: string;
  /** ws://host:8095/ws — Music-Assistant-Direktverbindung. Optional: Card läuft auch
   *  rein mit `ha_players` (LMS/HA-media_player) ohne MA. */
  url?: string;
  token?: string; // MA access token, falls nicht Ingress
  player_id?: string; // Default-Player
  height?: number; // Card-Höhe in px (Default 500)
  /** Zusätzliche `media_player`-Entities (z.B. LMS/squeezebox), die über `hass` gesteuert
   *  werden — fügen sich neben den MA-Playern in dieselbe UI ein. */
  ha_players?: string[];
}

/** State-Objekt einer HA-Entity (Ausschnitt von `hass.states[entity_id]`). */
export interface HassEntityState {
  entity_id: string;
  state: string;
  attributes: Record<string, unknown>;
  last_changed?: string;
  last_updated?: string;
}

/**
 * Schlankes HA-Frontend-Interface (A4). Für den MA-Direktpfad kaum genutzt (Editor reicht
 * es nur an `ha-form` durch); für den LMS-Pfad (LmsHaBackend) sind `states`/`callService`/
 * `callWS` die einzige Schnittstelle. Alle optional, damit Editor/Tests ohne volles hass laufen.
 */
export interface HomeAssistant {
  language?: string;
  themes?: { darkMode?: boolean };
  states?: Record<string, HassEntityState>;
  /** Entity-Registry — `platform` = Integration (z.B. "squeezebox") für Feature-Erkennung. */
  entities?: Record<string, { platform?: string }>;
  /** Registrierte Services je Domain — Existenz von `squeezebox.call_query` als Fallback-Check. */
  services?: Record<string, Record<string, unknown>>;
  callService?: (
    domain: string,
    service: string,
    serviceData?: Record<string, unknown>,
    target?: Record<string, unknown>,
  ) => Promise<unknown>;
  callWS?: <T = unknown>(msg: Record<string, unknown>) => Promise<T>;
  [key: string]: unknown;
}
