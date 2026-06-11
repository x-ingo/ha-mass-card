// Portiert aus music_assistant_models — nur die für Phase 1 benötigten Typen.

export type PlaybackState = "idle" | "playing" | "paused" | "buffering";
export type RepeatMode = "off" | "one" | "all";

export interface MediaItemImage {
  type: string;
  path: string;
  provider: string;
  remotely_accessible: boolean;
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

export interface Player {
  player_id: string;
  name: string;
  available: boolean;
  volume_level: number | null;
  playback_state: PlaybackState;
  active_source: string | null;
  group_childs: string[];
  synced_to: string | null;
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
  path?: string;      // nur bei Folder
  image?: MediaItemImage;
  is_playable?: boolean;
}

export interface CardConfig {
  type: string;
  url: string;         // ws://host:8095/ws
  token?: string;      // MA access token, falls nicht Ingress
  player_id?: string;  // Default-Player
}
