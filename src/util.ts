// Reine, seiteneffektfreie Helfer — bewusst aus der Card herausgezogen, damit sie
// ohne DOM/Lit unit-testbar sind (E2/E3).

import type { BrowseItem, MediaItemImage } from "./mass/types.js";

/** MA liefert mdi-Namen als "mdi-speaker" (Bindestrich) — HA braucht "mdi:speaker". */
export function normalizeMdi(name?: string | null): string | null {
  if (!name) return null;
  if (name.startsWith("mdi:")) return name;
  if (name.startsWith("mdi-")) return `mdi:${name.slice(4)}`;
  return `mdi:${name}`;
}

/** Cover-Bild eines MediaItems — liegt in MA in `metadata.images[]`, nicht top-level. */
export function pickItemImage(item: BrowseItem): MediaItemImage | null {
  const imgs = item.metadata?.images;
  if (imgs?.length) return imgs.find((i) => i.type === "thumb") ?? imgs[0];
  return item.image ?? null;
}

/**
 * Bild-URL aus einem MediaItemImage (C1/C4):
 * 1. `proxy_id` → moderner Endpoint `/imageproxy/<id>?size=…`
 * 2. remote/volle http-URL → direkt
 * 3. sonst Legacy-Query mit korrektem Provider.
 */
export function buildImageUrl(
  img: MediaItemImage | null | undefined,
  httpBase: string,
  size = 256,
): string | null {
  if (!img) return null;
  if (img.proxy_id) return `${httpBase}/imageproxy/${img.proxy_id}?size=${size}`;
  if (img.path?.startsWith("http")) return img.path;
  if (!img.path) return null;
  const params = new URLSearchParams({
    path: img.path,
    provider: img.provider || "url",
    size: String(size),
  });
  return `${httpBase}/imageproxy?${params.toString()}`;
}

/** ws://host:8095/ws → http://host:8095  (Basis für den Imageproxy). */
export function httpBaseFromWsUrl(url?: string): string {
  return url?.replace(/^ws/, "http").replace(/\/ws$/, "") ?? "";
}

/**
 * Wählt den anzuzeigenden Player. Robust gegen den Connect-Race (MA und LMS verbinden
 * asynchron): solange der Nutzer nichts manuell gewählt hat, wird ein spielendes Gerät auch
 * dann noch bevorzugt, wenn vorher eine (verfrühte) Auto-Auswahl getroffen wurde.
 *
 * Priorität:
 *  1. manuelle Wahl, solange gültig
 *  2. konfigurierter Standard-Player (`player_id`)
 *  3. ohne gültige Auswahl: spielendes Gerät, sonst erstes
 *  4. Auto-Auswahl war nicht-spielend, aber es spielt etwas → darauf nachziehen
 *  5. sonst aktuelle Auswahl behalten
 */
export function chooseSelection(opts: {
  candidateIds: string[];
  preferred?: string;
  playingId?: string | null;
  prev: string | null;
  prevPlaying: boolean;
  userSelected: boolean;
}): string | null {
  const { candidateIds, preferred, playingId, prev, prevPlaying, userSelected } = opts;
  const ids = new Set(candidateIds);
  const playing = playingId && ids.has(playingId) ? playingId : null;
  const prevValid = !!prev && ids.has(prev);

  if (userSelected && prevValid) return prev;
  if (preferred && ids.has(preferred)) return preferred;
  if (!prevValid) return playing ?? candidateIds[0] ?? null;
  if (!prevPlaying && playing) return playing;
  return prev;
}

/** Smart-Default je Browse-Ebene: Tracks/Radio → Liste, sonst Grid. */
export function smartBrowseLayout(items: BrowseItem[]): "list" | "grid" {
  if (!items.length) return "list";
  const listTypes = new Set(["track", "radio"]);
  let list = 0;
  let grid = 0;
  for (const it of items) {
    if (listTypes.has(it.media_type)) list++;
    else grid++;
  }
  return list > grid ? "list" : "grid";
}
