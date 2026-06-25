import { describe, it, expect } from "vitest";
import {
  buildImageUrl,
  chooseSelection,
  httpBaseFromWsUrl,
  normalizeMdi,
  pickItemImage,
  smartBrowseLayout,
} from "./util.js";
import type { BrowseItem, MediaItemImage } from "./mass/types.js";

describe("normalizeMdi", () => {
  it("wandelt MAs Bindestrich-Form in HAs Doppelpunkt-Form", () => {
    expect(normalizeMdi("mdi-speaker")).toBe("mdi:speaker");
  });
  it("lässt korrekte mdi:-Namen unverändert", () => {
    expect(normalizeMdi("mdi:cast")).toBe("mdi:cast");
  });
  it("präfixt nackte Namen", () => {
    expect(normalizeMdi("television")).toBe("mdi:television");
  });
  it("gibt null bei leer/undefined", () => {
    expect(normalizeMdi(undefined)).toBeNull();
    expect(normalizeMdi("")).toBeNull();
  });
});

describe("httpBaseFromWsUrl", () => {
  it("ws://host:8095/ws → http://host:8095", () => {
    expect(httpBaseFromWsUrl("ws://192.168.2.102:8095/ws")).toBe("http://192.168.2.102:8095");
  });
  it("wss:// → https://", () => {
    expect(httpBaseFromWsUrl("wss://ma.example/ws")).toBe("https://ma.example");
  });
  it("undefined → leer", () => {
    expect(httpBaseFromWsUrl(undefined)).toBe("");
  });
});

describe("buildImageUrl", () => {
  const base = "http://ma:8095";
  it("nutzt proxy_id (moderner Endpoint)", () => {
    const img = {
      type: "thumb",
      path: "x",
      provider: "spotify",
      remotely_accessible: false,
      proxy_id: "abc",
    } as MediaItemImage;
    expect(buildImageUrl(img, base, 256)).toBe("http://ma:8095/imageproxy/abc?size=256");
  });
  it("reicht volle http-URLs direkt durch", () => {
    const img = {
      type: "thumb",
      path: "https://cdn/x.jpg",
      provider: "spotify",
      remotely_accessible: true,
    } as MediaItemImage;
    expect(buildImageUrl(img, base)).toBe("https://cdn/x.jpg");
  });
  it("baut Legacy-Query mit korrektem Provider für interne Pfade", () => {
    const img = {
      type: "thumb",
      path: "/local/cover",
      provider: "filesystem",
      remotely_accessible: false,
    } as MediaItemImage;
    const url = buildImageUrl(img, base, 128);
    expect(url).toContain("/imageproxy?");
    expect(url).toContain("provider=filesystem");
    expect(url).toContain("size=128");
  });
  it("null bei fehlendem Bild", () => {
    expect(buildImageUrl(null, base)).toBeNull();
  });
});

describe("pickItemImage", () => {
  it("bevorzugt metadata.images[type=thumb]", () => {
    const item = {
      media_type: "album",
      item_id: "1",
      name: "A",
      metadata: {
        images: [
          { type: "fanart", path: "f", provider: "p", remotely_accessible: true },
          { type: "thumb", path: "t", provider: "p", remotely_accessible: true },
        ],
      },
    } as BrowseItem;
    expect(pickItemImage(item)?.path).toBe("t");
  });
  it("fällt auf top-level image zurück", () => {
    const item = {
      media_type: "track",
      item_id: "1",
      name: "A",
      image: { type: "thumb", path: "i", provider: "p", remotely_accessible: true },
    } as BrowseItem;
    expect(pickItemImage(item)?.path).toBe("i");
  });
  it("null wenn nichts da", () => {
    expect(
      pickItemImage({ media_type: "track", item_id: "1", name: "A" } as BrowseItem),
    ).toBeNull();
  });
});

describe("chooseSelection", () => {
  const base = {
    candidateIds: ["ma1", "ma2", "lms-ha:x"],
    preferred: undefined,
    playingId: null,
    prev: null,
    prevPlaying: false,
    userSelected: false,
  };
  it("ohne gültige Auswahl: spielendes Gerät bevorzugt, sonst erstes", () => {
    expect(chooseSelection({ ...base, playingId: "lms-ha:x" })).toBe("lms-ha:x");
    expect(chooseSelection({ ...base })).toBe("ma1");
  });
  it("Connect-Race: verfrühte Nicht-spielende Auto-Auswahl wird auf spielendes Gerät nachgezogen", () => {
    // prev = MA (verfrüht gewählt, spielt nicht), LMS spielt → wechselt auf LMS
    expect(
      chooseSelection({ ...base, prev: "ma1", prevPlaying: false, playingId: "lms-ha:x" }),
    ).toBe("lms-ha:x");
  });
  it("spielende aktuelle Auswahl wird nicht weggezogen", () => {
    expect(
      chooseSelection({ ...base, prev: "ma1", prevPlaying: true, playingId: "lms-ha:x" }),
    ).toBe("ma1");
  });
  it("manuelle Wahl bleibt, solange gültig", () => {
    expect(
      chooseSelection({
        ...base,
        userSelected: true,
        prev: "ma1",
        prevPlaying: false,
        playingId: "lms-ha:x",
      }),
    ).toBe("ma1");
  });
  it("manuelle Wahl ungültig → fällt auf spielendes/erstes zurück", () => {
    expect(
      chooseSelection({ ...base, userSelected: true, prev: "weg", playingId: "lms-ha:x" }),
    ).toBe("lms-ha:x");
  });
  it("preferred gewinnt, wenn gültig", () => {
    expect(chooseSelection({ ...base, preferred: "ma2", prev: "ma1", playingId: "lms-ha:x" })).toBe(
      "ma2",
    );
  });
  it("nichts spielt, Auswahl gültig → behalten", () => {
    expect(chooseSelection({ ...base, prev: "ma2", prevPlaying: false, playingId: null })).toBe(
      "ma2",
    );
  });
});

describe("smartBrowseLayout", () => {
  const mk = (t: string): BrowseItem => ({ media_type: t, item_id: t, name: t });
  it("Tracks/Radio → Liste", () => {
    expect(smartBrowseLayout([mk("track"), mk("track"), mk("radio")])).toBe("list");
  });
  it("Alben/Ordner → Grid", () => {
    expect(smartBrowseLayout([mk("album"), mk("artist"), mk("folder")])).toBe("grid");
  });
  it("leer → Liste", () => {
    expect(smartBrowseLayout([])).toBe("list");
  });
});
