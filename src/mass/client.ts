import type {
  BrowseItem,
  CommandMessage,
  IncomingMessage,
  MassEvent,
  Player,
  PlayerQueue,
  ProviderManifest,
  QueueItem,
  ServerInfoMessage,
} from "./types.js";

type EventHandler = (event: MassEvent) => void;
type PendingCommand = {
  resolve: (value: unknown) => void;
  reject: (reason: unknown) => void;
  timer?: ReturnType<typeof setTimeout>;
  accumulated?: unknown[]; // für partial-Antworten bei großen Browse-Listen
};

/** Timeout pro Command — hängt der Server, darf die Promise nicht ewig offen bleiben (B1). */
const COMMAND_TIMEOUT_MS = 10_000;
/** Reconnect-Backoff (B2). */
const RECONNECT_BASE_MS = 1_000;
const RECONNECT_MAX_MS = 30_000;

export class MassClient {
  private ws: WebSocket | null = null;
  private msgCounter = 0;
  private pending = new Map<string, PendingCommand>();
  private eventHandlers: EventHandler[] = [];
  private connectPromise: Promise<ServerInfoMessage> | null = null;
  private connectResolve: ((info: ServerInfoMessage) => void) | null = null;
  private connectReject: ((err: Error) => void) | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private reconnectAttempts = 0;
  private url: string;
  private token: string | undefined;

  serverInfo: ServerInfoMessage | null = null;

  onStateChange?: () => void;
  connected = false;
  /** Auth ist endgültig fehlgeschlagen (Token ungültig) → kein Reconnect-Loop. */
  authFailed = false;
  /** letzte Fehlermeldung (für die UI). */
  lastError: string | null = null;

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
    this.reconnectTimer = null;
    this._rejectAllPending("Verbindung getrennt");
    this.ws?.close();
    this.ws = null;
    this.connected = false;
    this.connectPromise = null;
  }

  /** Alle offenen Commands abräumen (z.B. bei Disconnect) — keine ewig hängenden Promises. */
  private _rejectAllPending(reason: string): void {
    for (const [, p] of this.pending) {
      if (p.timer) clearTimeout(p.timer);
      p.reject(new Error(reason));
    }
    this.pending.clear();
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
      if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
        reject(new Error("Nicht mit Music Assistant verbunden"));
        return;
      }
      const timer = setTimeout(() => {
        if (this.pending.delete(message_id))
          reject(new Error(`Timeout: '${command}' ohne Antwort (${COMMAND_TIMEOUT_MS / 1000}s)`));
      }, COMMAND_TIMEOUT_MS);
      this.pending.set(message_id, { resolve: resolve as (v: unknown) => void, reject, timer });
      try {
        this.ws.send(JSON.stringify(msg));
      } catch (err) {
        clearTimeout(timer);
        this.pending.delete(message_id);
        reject(err);
      }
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

  getProviderManifests(): Promise<ProviderManifest[]> {
    return this.sendCommand("providers/manifests");
  }

  playMedia(queue_id: string, uri: string, option = "play"): Promise<void> {
    return this.sendCommand("player_queues/play_media", { queue_id, media: uri, option });
  }

  // --- Player power & grouping ---

  setPower(player_id: string, powered: boolean): Promise<void> {
    return this.sendCommand("players/cmd/power", { player_id, powered });
  }

  setVolumeMuted(player_id: string, muted: boolean): Promise<void> {
    return this.sendCommand("players/cmd/volume_mute", { player_id, muted });
  }

  /**
   * Player zu einem Ziel-Player (Sync-Leader/Gruppe) hinzufügen/entfernen.
   * Ein einziger Delta-Befehl statt n Einzelbefehle (siehe set_members in MA).
   */
  setMembers(
    target_player: string,
    player_ids_to_add: string[],
    player_ids_to_remove: string[],
  ): Promise<void> {
    return this.sendCommand("players/cmd/set_members", {
      target_player,
      player_ids_to_add,
      player_ids_to_remove,
    });
  }

  ungroup(player_id: string): Promise<void> {
    return this.sendCommand("players/cmd/ungroup", { player_id });
  }

  // --- Queue editing ---

  /** pos_shift: >0 = nach unten, <0 = nach oben, 0 = an den Anfang (als Nächstes). */
  moveQueueItem(queue_id: string, queue_item_id: string, pos_shift: number): Promise<void> {
    return this.sendCommand("player_queues/move_item", { queue_id, queue_item_id, pos_shift });
  }

  deleteQueueItem(queue_id: string, queue_item_id: string): Promise<void> {
    return this.sendCommand("player_queues/delete_item", {
      queue_id,
      item_id_or_index: queue_item_id,
    });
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
      if (!this.lastError) this.lastError = "WebSocket-Fehler";
      this.connectReject?.(new Error("WebSocket error"));
    };

    ws.onclose = () => {
      this.connected = false;
      // offene Commands sofort abräumen statt sie in den Timeout laufen zu lassen
      this._rejectAllPending("Verbindung unterbrochen");
      this.onStateChange?.();
      this._scheduleReconnect();
    };
  }

  private async _handleMessage(msg: IncomingMessage): Promise<void> {
    // Server info is the first message (no type field in the raw JSON —
    // we detect it by the presence of server_version)
    const raw = msg as unknown as Record<string, unknown>;

    if ("server_version" in raw) {
      this.serverInfo = raw as unknown as ServerInfoMessage;
      if (this.token) {
        await this._authenticate(this.token);
      } else {
        this.reconnectAttempts = 0;
        this.lastError = null;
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
        if (pending.timer) clearTimeout(pending.timer);
        this.pending.delete(id);
        pending.reject(new Error(String(raw["details"])));
        return;
      }

      const isPartial = raw["partial"] === true;
      const chunk = (raw as { result: unknown })["result"];

      if (isPartial && Array.isArray(chunk)) {
        (pending.accumulated ??= []).push(...chunk);
        // Server antwortet → Timeout entschärfen (Stream läuft).
        if (pending.timer) {
          clearTimeout(pending.timer);
          pending.timer = undefined;
        }
        return; // weiter auf finale Antwort warten
      }

      if (pending.timer) clearTimeout(pending.timer);
      this.pending.delete(id);
      pending.resolve(
        pending.accumulated && Array.isArray(chunk) ? [...pending.accumulated, ...chunk] : chunk,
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
    const timer = setTimeout(() => {
      if (this.pending.delete(message_id)) {
        this.lastError = "Authentifizierung: Timeout";
        this.connectReject?.(new Error(this.lastError));
      }
    }, COMMAND_TIMEOUT_MS);
    return new Promise<void>((resolve, reject) => {
      this.pending.set(message_id, {
        timer,
        resolve: () => {
          if (timer) clearTimeout(timer);
          this.reconnectAttempts = 0;
          this.authFailed = false;
          this.lastError = null;
          this.connected = true;
          this.onStateChange?.();
          this.connectResolve?.(this.serverInfo!);
          this.connectResolve = null;
          resolve();
        },
        reject: (err) => {
          if (timer) clearTimeout(timer);
          // Auth-Fehler ist endgültig (Token ungültig) → kein Reconnect-Loop.
          this.authFailed = true;
          this.lastError = `Token ungültig/abgelehnt: ${err instanceof Error ? err.message : err}`;
          this.connectReject?.(new Error(this.lastError));
          reject(err);
        },
      });
      this.ws!.send(JSON.stringify(authMsg));
    });
  }

  private _scheduleReconnect(): void {
    if (this.reconnectTimer) return;
    if (this.authFailed) return; // Token ungültig → erneutes Verbinden bringt nichts
    // exponentielles Backoff mit Jitter, gedeckelt (B2)
    const delay =
      Math.min(RECONNECT_MAX_MS, RECONNECT_BASE_MS * 2 ** this.reconnectAttempts) +
      Math.random() * 500;
    this.reconnectAttempts++;
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connectPromise = null;
      this.connect();
    }, delay);
  }
}
