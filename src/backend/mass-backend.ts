// MassBackend: dünner Wrapper um den MA-WebSocket-Client (MassClient), der das generische
// Backend-Interface erfüllt. Hält den Client als reinen Protokoll-Client unverändert und
// übersetzt nur dessen MA-spezifische WS-Events auf normalisierte BackendEvents.

import { MassClient } from "../mass/client.js";
import type { Backend, BackendEvent, PlayMediaOption } from "./types.js";
import type {
  BrowseItem,
  MassEvent,
  Player,
  PlayerQueue,
  ProviderManifest,
  QueueItem,
  RepeatMode,
} from "../mass/types.js";

export class MassBackend implements Backend {
  onStateChange?: () => void;

  private client: MassClient;
  private handlers: ((event: BackendEvent) => void)[] = [];
  private unsubInner?: () => void;

  constructor(url: string, token?: string) {
    this.client = new MassClient(url, token);
    this.client.onStateChange = () => this.onStateChange?.();
    this.unsubInner = this.client.onEvent((ev) => this._translate(ev));
  }

  get connected(): boolean {
    return this.client.connected;
  }
  get authFailed(): boolean {
    return this.client.authFailed;
  }
  get lastError(): string | null {
    return this.client.lastError;
  }

  async connect(): Promise<void> {
    await this.client.connect();
  }

  disconnect(): void {
    this.unsubInner?.();
    this.unsubInner = undefined;
    this.handlers = [];
    this.client.disconnect();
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

  /** MA-WS-Event → normalisiertes BackendEvent (object_id = queue_id = player_id bei MA). */
  private _translate(ev: MassEvent): void {
    switch (ev.event) {
      case "queue_updated":
      case "queue_added":
        this._emit({ kind: "queues" });
        break;
      case "queue_items_updated":
        if (ev.object_id) this._emit({ kind: "queue-items", playerId: ev.object_id });
        break;
      case "queue_time_updated":
        if (ev.object_id) {
          const data = ev.data as { elapsed_time: number };
          this._emit({ kind: "elapsed", playerId: ev.object_id, elapsed: data.elapsed_time });
        }
        break;
      case "player_updated":
      case "player_added":
      case "player_removed":
        this._emit({ kind: "players" });
        break;
    }
  }

  // --- Daten ---
  async getPlayers(): Promise<Player[]> {
    // MA bietet für jeden Player eine volle Queue → synthetische "queue"-Capability ergänzen,
    // damit die UI den Queue-Tab generisch (quellenunabhängig) ein-/ausblenden kann.
    const players = await this.client.getPlayers();
    return players.map((p) =>
      p.supported_features.includes("queue")
        ? p
        : { ...p, supported_features: [...p.supported_features, "queue"] },
    );
  }
  getQueues(): Promise<PlayerQueue[]> {
    return this.client.getQueues();
  }
  getQueueItems(playerId: string): Promise<QueueItem[]> {
    return this.client.getQueueItems(playerId);
  }
  getProviderManifests(): Promise<ProviderManifest[]> {
    return this.client.getProviderManifests();
  }
  browse(path?: string): Promise<BrowseItem[]> {
    return this.client.browse(path);
  }

  // --- Transport / Wiedergabe ---
  playPause(playerId: string): Promise<void> {
    return this.client.playPause(playerId);
  }
  next(playerId: string): Promise<void> {
    return this.client.next(playerId);
  }
  previous(playerId: string): Promise<void> {
    return this.client.previous(playerId);
  }
  seek(playerId: string, position: number): Promise<void> {
    return this.client.seek(playerId, position);
  }
  setShuffle(playerId: string, enabled: boolean): Promise<void> {
    return this.client.sendCommand<void>("player_queues/shuffle", {
      queue_id: playerId,
      shuffle_enabled: enabled,
    });
  }
  setRepeat(playerId: string, mode: RepeatMode): Promise<void> {
    return this.client.sendCommand<void>("player_queues/repeat", {
      queue_id: playerId,
      repeat_mode: mode,
    });
  }
  playIndex(playerId: string, index: number): Promise<void> {
    return this.client.sendCommand<void>("player_queues/play_index", {
      queue_id: playerId,
      index,
    });
  }
  playMedia(playerId: string, uri: string, option: PlayMediaOption): Promise<void> {
    return this.client.playMedia(playerId, uri, option);
  }

  // --- Queue-Editing ---
  moveQueueItem(playerId: string, itemId: string, posShift: number): Promise<void> {
    return this.client.moveQueueItem(playerId, itemId, posShift);
  }
  deleteQueueItem(playerId: string, itemId: string): Promise<void> {
    return this.client.deleteQueueItem(playerId, itemId);
  }

  // --- Player ---
  setVolume(playerId: string, volume: number): Promise<void> {
    return this.client.setVolume(playerId, volume);
  }
  setMuted(playerId: string, muted: boolean): Promise<void> {
    return this.client.setVolumeMuted(playerId, muted);
  }
  setPower(playerId: string, on: boolean): Promise<void> {
    return this.client.setPower(playerId, on);
  }
  setMembers(targetPlayerId: string, add: string[], remove: string[]): Promise<void> {
    return this.client.setMembers(targetPlayerId, add, remove);
  }
  ungroup(playerId: string): Promise<void> {
    return this.client.ungroup(playerId);
  }
}
