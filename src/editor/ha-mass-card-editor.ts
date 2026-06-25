import { LitElement, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { MassClient } from "../mass/client.js";
import type { CardConfig, HomeAssistant, Player } from "../mass/types.js";

/**
 * Grafischer Konfig-Editor für ha-mass-card.
 *
 * Nutzt HAs `ha-form` (schema-getriebenes Formular). Der Player-Dropdown ist
 * dynamisch: der Editor öffnet mit den aktuell eingegebenen url+token eine
 * eigene MA-WS-Verbindung, holt `players/all` und füllt die Auswahl. Solange
 * keine gültige Verbindung besteht, fällt `player_id` auf ein Textfeld zurück.
 */
@customElement("ha-mass-card-editor")
export class HaMassCardEditor extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @state() private _config?: CardConfig;
  @state() private _players: Player[] = [];
  @state() private _loadError: string | null = null;

  /** Verbindungs-Key (url|token), für den zuletzt Player geladen wurden. */
  private _loadedKey: string | null = null;
  private _loadTimer?: ReturnType<typeof setTimeout>;

  setConfig(config: CardConfig): void {
    this._config = config;
    this._scheduleLoadPlayers();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    clearTimeout(this._loadTimer);
  }

  // --- Schema (dynamisch, wegen Player-Optionen) ---

  private _schema() {
    const playerField = this._players.length
      ? {
          name: "player_id",
          selector: {
            select: {
              mode: "dropdown",
              custom_value: true,
              options: this._players.map((p) => ({
                value: p.player_id,
                label: p.display_name || p.name || p.player_id,
              })),
            },
          },
        }
      : { name: "player_id", selector: { text: {} } };

    return [
      { name: "url", selector: { text: {} } },
      { name: "token", selector: { text: { type: "password" } } },
      playerField,
      {
        name: "ha_players",
        selector: { entity: { multiple: true, filter: { domain: "media_player" } } },
      },
      {
        name: "height",
        selector: {
          number: { min: 250, max: 1000, step: 10, mode: "box", unit_of_measurement: "px" },
        },
      },
    ];
  }

  private _computeLabel = (s: { name: string }): string =>
    ({
      url: "Music-Assistant-URL (WebSocket, optional)",
      token: "API-Token",
      player_id: "Standard-Player (optional)",
      ha_players: "LMS-/HA-Player (optional)",
      height: "Höhe",
    })[s.name] ?? s.name;

  private _computeHelper = (s: { name: string }): string | undefined =>
    ({
      url: "z. B. ws://192.168.2.102:8095/ws — leer lassen für reinen LMS-/HA-Betrieb",
      token: "Aus MA: Einstellungen → Authentifizierung → Token erstellen",
      player_id:
        this._players.length || !this._config?.url
          ? "Player, der beim Laden vorausgewählt wird"
          : this._loadError
            ? `Player-Liste nicht ladbar (${this._loadError}) — ID manuell eingeben`
            : "Verbinde…",
      ha_players:
        "media_player-Entities (z. B. LMS/squeezebox), die zusätzlich zu MA gesteuert werden",
    })[s.name];

  // --- Player dynamisch nachladen ---

  private _scheduleLoadPlayers(): void {
    clearTimeout(this._loadTimer);
    this._loadTimer = setTimeout(() => this._loadPlayers(), 400);
  }

  private async _loadPlayers(): Promise<void> {
    const url = this._config?.url;
    const token = this._config?.token;
    if (!url) {
      this._players = [];
      this._loadedKey = null;
      return;
    }
    const key = `${url}|${token ?? ""}`;
    if (key === this._loadedKey) return; // schon geladen
    this._loadedKey = key;
    this._loadError = null;

    const client = new MassClient(url, token);
    try {
      await client.connect();
      this._players = await client.getPlayers();
    } catch (err) {
      this._players = [];
      this._loadError = String(err instanceof Error ? err.message : err);
    } finally {
      client.disconnect();
    }
    this.requestUpdate();
  }

  // --- Änderungen zurückmelden ---

  private _valueChanged(ev: CustomEvent): void {
    ev.stopPropagation();
    const value = ev.detail.value as Partial<CardConfig>;
    const config: CardConfig = {
      ...(this._config ?? { type: "custom:ha-mass-card", url: "" }),
      ...value,
    };
    // leere optionale Felder entfernen, damit die YAML sauber bleibt
    if (!config.url) delete config.url;
    if (!config.token) delete config.token;
    if (!config.player_id) delete config.player_id;
    if (!config.ha_players || config.ha_players.length === 0) delete config.ha_players;
    if (!config.height) delete config.height;

    this._config = config;
    this._scheduleLoadPlayers();

    this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config },
        bubbles: true,
        composed: true,
      }),
    );
  }

  render() {
    if (!this._config) return nothing;
    return html`
      <ha-form
        .hass=${this.hass}
        .data=${this._config}
        .schema=${this._schema()}
        .computeLabel=${this._computeLabel}
        .computeHelper=${this._computeHelper}
        @value-changed=${this._valueChanged}
      ></ha-form>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "ha-mass-card-editor": HaMassCardEditor;
  }
}
