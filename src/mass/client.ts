import type {
  BrowseItem,
  CommandMessage,
  IncomingMessage,
  MassEvent,
  Player,
  PlayerQueue,
  QueueItem,
  ServerInfoMessage,
} from "./types.js";

type EventHandler = (event: MassEvent) => void;
type PendingCommand = {
  resolve: (value: unknown) => void;
  reject: (reason: unknown) => void;
  accumulated?: unknown[];  // für partial-Antworten bei großen Browse-Listen
};

export class MassClient {
  private ws: WebSocket | null = null;
  private msgCounter = 0;
  private pending = new Map<string, PendingCommand>();
  private eventHandlers: EventHandler[] = [];
  private connectPromise: Promise<ServerInfoMessage> | null = null;
  private connectResolve: ((info: ServerInfoMessage) => void) | null = null;
  private connectReject: ((err: Error) => void) | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private url: string;
  private token: string | undefined;

  serverInfo: ServerInfoMessage | null = null;

  onStateChange?: () => void;
  connected = false;

  constructor(url: string, token?: string) {
    this.url = url;
    this.token = token;
  }

  connect(): Promise<ServerInfoMessage> {
    if (this.connectPromise) return this.connectPromise;
    this.connectPromise = new Promise<ServerInfoMessage>((resolve, reject) => {
      this.connectResolve = resolve;
      this.connectReject = reject;
      this._openSocket();
    });
    return this.connectPromise;
  }

  disconnect(): void {
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.ws?.close();
    this.ws = null;
    this.connected = false;
    this.connectPromise = null;
  }

  onEvent(handler: EventHandler): () => void {
    this.eventHandlers.push(handler);
    return () => {
      this.eventHandlers = this.eventHandlers.filter((h) => h !== handler);
    };
  }

  async sendCommand<T>(command: string, args?: Record<string, unknown>): Promise<T> {
    const message_id = String(++this.msgCounter);
    const msg: CommandMessage = { message_id, command, args };
    return new Promise<T>((resolve, reject) => {
      this.pending.set(message_id, {
        resolve: resolve as (v: unknown) => void,
        reject,
      });
      this.ws!.send(JSON.stringify(msg));
    });
  }

  // Convenience API wrappers
  getPlayers(): Promise<Player[]> {
    return this.sendCommand("players/all");
  }

  getQueues(): Promise<PlayerQueue[]> {
    return this.sendCommand("player_queues/all");
  }

  getQueue(queue_id: string): Promise<PlayerQueue> {
    return this.sendCommand("player_queues/get", { queue_id });
  }

  getQueueItems(queue_id: string, limit = 500, offset = 0): Promise<QueueItem[]> {
    return this.sendCommand("player_queues/items", { queue_id, limit, offset });
  }

  playPause(queue_id: string): Promise<void> {
    return this.sendCommand("player_queues/play_pause", { queue_id });
  }

  next(queue_id: string): Promise<void> {
    return this.sendCommand("player_queues/next", { queue_id });
  }

  previous(queue_id: string): Promise<void> {
    return this.sendCommand("player_queues/previous", { queue_id });
  }

  stop(queue_id: string): Promise<void> {
    return this.sendCommand("player_queues/stop", { queue_id });
  }

  setVolume(player_id: string, volume_level: number): Promise<void> {
    return this.sendCommand("players/cmd/volume_set", { player_id, volume_level });
  }

  seek(queue_id: string, position: number): Promise<void> {
    return this.sendCommand("player_queues/seek", { queue_id, position });
  }

  browse(path?: string): Promise<BrowseItem[]> {
    return this.sendCommand("music/browse", path ? { path } : {});
  }

  playMedia(queue_id: string, uri: string, option = "play"): Promise<void> {
    return this.sendCommand("player_queues/play_media", { queue_id, media: uri, option });
  }

  // Internal

  private _openSocket(): void {
    const ws = new WebSocket(this.url);
    this.ws = ws;

    ws.onopen = () => {
      // Server sends server_info immediately; auth follows if token provided
    };

    ws.onmessage = (evt: MessageEvent) => {
      const msg = JSON.parse(evt.data as string) as IncomingMessage;
      this._handleMessage(msg);
    };

    ws.onerror = () => {
      this.connectReject?.(new Error("WebSocket error"));
    };

    ws.onclose = () => {
      this.connected = false;
      this.onStateChange?.();
      this._scheduleReconnect();
    };
  }

  private async _handleMessage(msg: IncomingMessage): Promise<void> {
    // Server info is the first message (no type field in the raw JSON —
    // we detect it by the presence of server_version)
    const raw = msg as Record<string, unknown>;

    if ("server_version" in raw) {
      this.serverInfo = raw as unknown as ServerInfoMessage;
      if (this.token) {
        await this._authenticate(this.token);
      } else {
        this.connected = true;
        this.onStateChange?.();
        this.connectResolve?.(this.serverInfo);
        this.connectResolve = null;
      }
      return;
    }

    if ("result" in raw || "error_code" in raw) {
      const id = raw["message_id"] as string;
      const pending = this.pending.get(id);
      if (!pending) return;

      if ("error_code" in raw) {
        this.pending.delete(id);
        pending.reject(new Error(String(raw["details"])));
        return;
      }

      const isPartial = raw["partial"] === true;
      const chunk = (raw as { result: unknown })["result"];

      if (isPartial && Array.isArray(chunk)) {
        (pending.accumulated ??= []).push(...chunk);
        return;  // weiter auf finale Antwort warten
      }

      this.pending.delete(id);
      pending.resolve(
        pending.accumulated && Array.isArray(chunk)
          ? [...pending.accumulated, ...chunk]
          : chunk,
      );
      return;
    }

    if ("event" in raw) {
      const event = raw as unknown as MassEvent;
      for (const h of this.eventHandlers) h(event);
    }
  }

  private async _authenticate(token: string): Promise<void> {
    const message_id = String(++this.msgCounter);
    const authMsg: CommandMessage = {
      message_id,
      command: "auth",
      args: { token },
    };
    return new Promise<void>((resolve, reject) => {
      this.pending.set(message_id, {
        resolve: () => {
          this.connected = true;
          this.onStateChange?.();
          this.connectResolve?.(this.serverInfo!);
          this.connectResolve = null;
          resolve();
        },
        reject: (err) => {
          this.connectReject?.(err as Error);
          reject(err);
        },
      });
      this.ws!.send(JSON.stringify(authMsg));
    });
  }

  private _scheduleReconnect(): void {
    if (this.reconnectTimer) return;
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connectPromise = null;
      this.connect();
    }, 5000);
  }
}
