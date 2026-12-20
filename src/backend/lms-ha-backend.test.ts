import { describe, it, expect } from "vitest";
import {
  LMS_PREFIX,
  LmsHaBackend,
  decodeMedia,
  encodeMedia,
  entityIdOf,
  entitySignature,
  featuresFromBitmask,
  isLmsMediaPath,
  mapBrowseChild,
  mapRawItem,
  mapHaPlayer,
  mapHaQueue,
  mapPlaybackState,
  nsId,
  parseQueueLoop,
} from "./lms-ha-backend.js";
import type { HaBrowseMedia } from "./lms-ha-backend.js";
import type { HassEntityState, HomeAssistant } from "../mass/types.js";

const st = (state: string, attributes: Record<string, unknown> = {}): HassEntityState => ({
  entity_id: "media_player.arzi",
  state,
  attributes,
});

describe("nsId / entityIdOf", () => {
  it("namespaced hin und zurück", () => {
    expect(nsId("media_player.arzi")).toBe(`${LMS_PREFIX}media_player.arzi`);
    expect(entityIdOf(nsId("media_player.arzi"))).toBe("media_player.arzi");
  });
  it("entityIdOf lässt unpräfixte IDs unverändert (MA)", () => {
    expect(entityIdOf("abc123")).toBe("abc123");
  });
});

describe("featuresFromBitmask", () => {
  it("power nur wenn TURN_ON UND TURN_OFF gesetzt", () => {
    expect(featuresFromBitmask(128 | 256)).toContain("power");
    expect(featuresFromBitmask(128)).not.toContain("power");
  });
  it("volume_set / volume_mute", () => {
    expect(featuresFromBitmask(4)).toContain("volume_set");
    expect(featuresFromBitmask(8)).toContain("volume_mute");
  });
  it("GROUPING → set_members (Phase 3)", () => {
    expect(featuresFromBitmask(524288)).toContain("set_members");
  });
});

describe("mapPlaybackState", () => {
  it("kennt playing/paused/buffering", () => {
    expect(mapPlaybackState("playing")).toBe("playing");
    expect(mapPlaybackState("paused")).toBe("paused");
    expect(mapPlaybackState("buffering")).toBe("buffering");
  });
  it("off/idle/unavailable → idle", () => {
    expect(mapPlaybackState("off")).toBe("idle");
    expect(mapPlaybackState("unavailable")).toBe("idle");
  });
});

describe("mapHaPlayer", () => {
  it("namespaced id, Volume ×100, Power aus Feature+state", () => {
    const p = mapHaPlayer(
      st("paused", {
        friendly_name: "Arbeitszimmerradio",
        supported_features: 128 | 256 | 4,
        volume_level: 0.4,
        is_volume_muted: false,
      }),
    );
    expect(p.player_id).toBe(`${LMS_PREFIX}media_player.arzi`);
    expect(p.name).toBe("Arbeitszimmerradio");
    expect(p.volume_level).toBe(40);
    expect(p.supported_features).toContain("power");
    expect(p.powered).toBe(true); // hat Power-Feature und state !== "off"
  });
  it("ohne Power-Feature ist powered null", () => {
    const p = mapHaPlayer(st("playing", { volume_level: 1, supported_features: 4 }));
    expect(p.powered).toBeNull();
    expect(p.volume_level).toBe(100);
  });
  it("state off → powered false (bei Power-Feature)", () => {
    const p = mapHaPlayer(st("off", { supported_features: 128 | 256 }));
    expect(p.powered).toBe(false);
  });

  it("group_members ohne self, namespaced; can_group_with = Peers ohne self", () => {
    const p = mapHaPlayer(
      st("playing", {
        supported_features: 524288,
        group_members: ["media_player.arzi", "media_player.wozi"],
      }),
      ["media_player.arzi", "media_player.wozi", "media_player.kizito"],
    );
    expect(p.supported_features).toContain("set_members");
    // self (media_player.arzi) ist raus, die anderen sind namespaced drin
    expect(p.group_members).toEqual([nsId("media_player.wozi")]);
    expect(p.can_group_with).toEqual([nsId("media_player.wozi"), nsId("media_player.kizito")]);
  });

  it("ungruppiert → leere group_members", () => {
    const p = mapHaPlayer(st("idle", { supported_features: 524288 }), ["media_player.arzi"]);
    expect(p.group_members).toEqual([]);
  });

  it("queueCapable steuert die synthetische queue-Capability", () => {
    expect(mapHaPlayer(st("idle"), [], true).supported_features).toContain("queue");
    expect(mapHaPlayer(st("idle"), [], false).supported_features).not.toContain("queue");
  });
});

describe("mapHaQueue", () => {
  it("baut current_item aus media_* und macht entity_picture absolut", () => {
    const q = mapHaQueue(
      st("playing", {
        friendly_name: "Arbeitszimmerradio",
        media_title: "Song",
        media_artist: "Artist",
        media_album_name: "Album",
        media_duration: 200,
        media_position: 10,
        media_position_updated_at: new Date().toISOString(),
        entity_picture: "/api/media_player_proxy/media_player.arzi?token=x",
        shuffle: true,
        repeat: "all",
      }),
      "http://ha.local:8123",
    );
    expect(q.queue_id).toBe(`${LMS_PREFIX}media_player.arzi`);
    expect(q.shuffle_enabled).toBe(true);
    expect(q.repeat_mode).toBe("all");
    expect(q.current_item?.name).toBe("Song");
    expect(q.current_item?.media_item?.artists?.[0].name).toBe("Artist");
    expect(q.current_item?.image?.path).toBe(
      "http://ha.local:8123/api/media_player_proxy/media_player.arzi?token=x",
    );
    // elapsed wird ab media_position hochgerechnet (>= 10)
    expect(q.elapsed_time).toBeGreaterThanOrEqual(10);
  });
  it("ohne media_title kein current_item", () => {
    const q = mapHaQueue(st("idle", { friendly_name: "X" }), "http://ha");
    expect(q.current_item).toBeNull();
    expect(q.repeat_mode).toBe("off");
  });
  it("absolute entity_picture-URLs bleiben unverändert", () => {
    const q = mapHaQueue(
      st("playing", { media_title: "T", entity_picture: "https://cdn/x.jpg" }),
      "http://ha",
    );
    expect(q.current_item?.image?.path).toBe("https://cdn/x.jpg");
  });
});

describe("Gruppieren (join/unjoin über hass)", () => {
  type Call = { domain: string; service: string; data?: Record<string, unknown> };
  const mk = () => {
    const calls: Call[] = [];
    const hass = {
      states: {},
      callService: (domain: string, service: string, data?: Record<string, unknown>) => {
        calls.push({ domain, service, data });
        return Promise.resolve();
      },
    } as unknown as HomeAssistant;
    const backend = new LmsHaBackend(["media_player.arzi", "media_player.wozi"], "http://ha");
    backend.updateHass(hass);
    return { backend, calls };
  };

  it("setMembers: Entfernte → unjoin, Hinzugefügte → ein join an den Ziel-Player", async () => {
    const { backend, calls } = mk();
    await backend.setMembers(nsId("media_player.arzi"), [nsId("media_player.wozi")], []);
    expect(calls).toEqual([
      {
        domain: "media_player",
        service: "join",
        data: { entity_id: "media_player.arzi", group_members: ["media_player.wozi"] },
      },
    ]);
  });

  it("setMembers: Entfernen löst unjoin auf der entfernten Entity aus", async () => {
    const { backend, calls } = mk();
    await backend.setMembers(nsId("media_player.arzi"), [], [nsId("media_player.wozi")]);
    expect(calls).toEqual([
      { domain: "media_player", service: "unjoin", data: { entity_id: "media_player.wozi" } },
    ]);
  });

  it("ungroup: unjoin auf dem Player selbst", async () => {
    const { backend, calls } = mk();
    await backend.ungroup(nsId("media_player.arzi"));
    expect(calls).toEqual([
      { domain: "media_player", service: "unjoin", data: { entity_id: "media_player.arzi" } },
    ]);
  });
});

describe("mapRawItem (rohes App-Menü)", () => {
  it("type:search → media_type 'search' mit path", () => {
    const i = mapRawItem({ id: "1.0", name: "Neue Suche", type: "search", hasitems: 1 }, "spotty")!;
    expect(i.media_type).toBe("search");
    expect(i.path).toBe(encodeMedia("app-spotty", "1.0"));
    expect(i.uri).toBeUndefined();
  });

  it("isaudio + url → Track mit music-uri (spotify://)", () => {
    const i = mapRawItem(
      { id: "1.0_b.6", name: "Kong", isaudio: 1, hasitems: 1, url: "spotify://track:abc" },
      "spotty",
    )!;
    expect(i.media_type).toBe("track");
    expect(i.uri).toBe(encodeMedia("music", "spotify://track:abc"));
  });

  it("hasitems ohne audio → Ordner (raw weiterbrowsen)", () => {
    const i = mapRawItem({ id: "1.0_b.1", name: "Alben", isaudio: 0, hasitems: 1 }, "spotty")!;
    expect(i.media_type).toBe("folder");
    expect(i.path).toBe(encodeMedia("app-spotty", "1.0_b.1"));
  });

  it("Container mit eigener url → Ordner + Play-uri (F4)", () => {
    const i = mapRawItem(
      { id: "1.0_b.1.2", name: "Migration", isaudio: 0, hasitems: 1, url: "spotify://album:xyz" },
      "spotty",
    )!;
    expect(i.media_type).toBe("folder");
    expect(i.uri).toBe(encodeMedia("music", "spotify://album:xyz"));
  });

  it("weder audio noch hasitems → null", () => {
    expect(mapRawItem({ id: "x", name: "Info", type: "text" }, "spotty")).toBeNull();
  });

  it("Bild: /imageproxy/<encoded>/… → eingebettete CDN-URL direkt", () => {
    const i = mapRawItem(
      {
        id: "1",
        name: "T",
        isaudio: 1,
        url: "spotify://track:1",
        image: "/imageproxy/https%3A%2F%2Fi.scdn.co%2Fimage%2Fab123/image.png",
      },
      "spotty",
    )!;
    expect(i.image?.path).toBe("https://i.scdn.co/image/ab123");
  });
});

describe("search (App-Kontext, roh über call_query)", () => {
  it("feuert spotty items …search… want_url:1 und löst Treffer aus query_result", async () => {
    type Call = { domain: string; service: string; data?: Record<string, unknown> };
    const calls: Call[] = [];
    const states: Record<string, HassEntityState> = {
      "media_player.arzi": {
        entity_id: "media_player.arzi",
        state: "playing",
        attributes: {},
      } as unknown as HassEntityState,
    };
    const hass = {
      states,
      callService: (domain: string, service: string, data?: Record<string, unknown>) => {
        calls.push({ domain, service, data });
        return Promise.resolve();
      },
    } as unknown as HomeAssistant;
    const backend = new LmsHaBackend(["media_player.arzi"], "http://ha");
    backend.updateHass(hass); // initial connect

    const p = backend.search(encodeMedia("app-spotty", "1.0"), "bonobo");

    // call_query mit den richtigen Parametern abgesetzt?
    const cq = calls.find((c) => c.service === "call_query" && c.data?.command === "spotty");
    expect(cq).toBeTruthy();
    expect(cq!.data!.parameters).toEqual([
      "items",
      "0",
      "200",
      "want_url:1",
      "item_id:1.0",
      "search:bonobo",
    ]);

    // Ergebnis trifft asynchron im query_result ein → updateHass löst die Suche auf.
    states["media_player.arzi"].attributes = {
      query_result: {
        count: 2,
        title: "bonobo",
        loop_loop: [
          { id: "1.0_b.6", name: "Kong", isaudio: 1, hasitems: 1, url: "spotify://track:abc" },
          { id: "1.0_b.1", name: "Alben", isaudio: 0, hasitems: 1 },
        ],
      },
    } as unknown as HassEntityState["attributes"];
    backend.updateHass(hass);

    const items = await p;
    expect(items).toHaveLength(2);
    expect(items[0].media_type).toBe("track");
    expect(items[0].uri).toBe(encodeMedia("music", "spotify://track:abc"));
    expect(items[1].media_type).toBe("folder");
  });
});

describe("updateHass: queue-items-Event bei Playlist-Änderung", () => {
  const stateWith = (qr: Record<string, unknown> | undefined) =>
    ({
      states: {
        "media_player.arzi": {
          entity_id: "media_player.arzi",
          state: "playing",
          attributes: qr ? { query_result: qr } : {},
        },
      },
    }) as unknown as HomeAssistant;

  it("emittiert queue-items nur wenn sich der Queue-Diskriminator ändert", () => {
    const backend = new LmsHaBackend(["media_player.arzi"], "http://ha");
    const events: string[] = [];
    backend.onEvent((e) => {
      if (e.kind === "queue-items") events.push(e.playerId);
    });

    // 1. Update = initial (markiert nur verbunden, kein Event).
    backend.updateHass(
      stateWith({ playlist_timestamp: 1, playlist_cur_index: 0, playlist_loop: [{}] }),
    );
    expect(events).toEqual([]);

    // Playlist mutiert (timestamp + Länge) → genau ein queue-items-Event für diesen Player.
    backend.updateHass(
      stateWith({ playlist_timestamp: 2, playlist_cur_index: 0, playlist_loop: [{}, {}] }),
    );
    expect(events).toEqual([nsId("media_player.arzi")]);

    // Gleiche Queue, nur erneuter Push → kein weiteres queue-items-Event.
    backend.updateHass(
      stateWith({ playlist_timestamp: 2, playlist_cur_index: 0, playlist_loop: [{}, {}] }),
    );
    expect(events).toEqual([nsId("media_player.arzi")]);
  });
});

describe("encodeMedia / decodeMedia", () => {
  it("kodiert content_type + content_id verlustfrei", () => {
    const enc = encodeMedia("app-spotty", "spotify:playlist:abc/def?x=1");
    expect(isLmsMediaPath(enc)).toBe(true);
    expect(decodeMedia(enc)).toEqual({
      contentType: "app-spotty",
      contentId: "spotify:playlist:abc/def?x=1",
    });
  });
  it("decodeMedia gibt null für MA-Pfade / undefined", () => {
    expect(decodeMedia(undefined)).toBeNull();
    expect(decodeMedia("library://album/5")).toBeNull();
    expect(isLmsMediaPath("library://album/5")).toBe(false);
  });
});

describe("mapBrowseChild", () => {
  const child = (p: Partial<HaBrowseMedia>): HaBrowseMedia => ({
    title: "X",
    media_content_type: "ct",
    media_content_id: "ci",
    ...p,
  });

  it("expandierbar + spielbar (Album) → NAV-Typ mit uri", () => {
    const i = mapBrowseChild(
      child({ media_class: "album", can_expand: true, can_play: true }),
      "http://ha",
    );
    expect(i?.media_type).toBe("album");
    expect(i?.uri).toBe(encodeMedia("ct", "ci"));
    expect(i?.path).toBeUndefined();
  });

  it("nur expandierbar (App-Ordner wie Spotty) → folder mit path, kein uri", () => {
    const i = mapBrowseChild(
      child({ title: "Spotty", media_class: "app", can_expand: true, can_play: false }),
      "http://ha",
    );
    expect(i?.media_type).toBe("folder");
    expect(i?.path).toBe(encodeMedia("ct", "ci"));
    expect(i?.uri).toBeUndefined();
  });

  it("nur spielbar (Track) → track mit uri", () => {
    const i = mapBrowseChild(child({ media_class: "track", can_play: true }), "http://ha");
    expect(i?.media_type).toBe("track");
    expect(i?.uri).toBe(encodeMedia("ct", "ci"));
  });

  it("channel/url → radio", () => {
    const i = mapBrowseChild(child({ media_class: "channel", can_play: true }), "http://ha");
    expect(i?.media_type).toBe("radio");
  });

  it("weder spielbar noch expandierbar → null (übersprungen)", () => {
    expect(mapBrowseChild(child({}), "http://ha")).toBeNull();
  });

  it("folderPlayUri: Ordner → dessen path (LMS-Pfad ist abspielbar, F4)", () => {
    const backend = new LmsHaBackend(["media_player.arzi"], "http://ha");
    const folder = mapBrowseChild(
      child({ media_class: "directory", can_expand: true, can_play: false }),
      "http://ha",
    )!;
    expect(folder.media_type).toBe("folder");
    expect(backend.folderPlayUri(folder)).toBe(folder.path);
  });

  it("folderPlayUri: Nav-Item → dessen uri", () => {
    const backend = new LmsHaBackend(["media_player.arzi"], "http://ha");
    const album = mapBrowseChild(
      child({ media_class: "album", can_expand: true, can_play: true }),
      "http://ha",
    )!;
    expect(backend.folderPlayUri(album)).toBe(album.uri);
  });

  it("Thumbnail relativ → absolut über Origin", () => {
    const i = mapBrowseChild(
      child({ can_play: true, thumbnail: "/api/media_player_proxy/x" }),
      "http://ha.local:8123",
    );
    expect(i?.image?.path).toBe("http://ha.local:8123/api/media_player_proxy/x");
  });
});

describe("Browse/Play über hass", () => {
  type WsMsg = Record<string, unknown>;
  const mk = (browseResult: HaBrowseMedia) => {
    const ws: WsMsg[] = [];
    const calls: { service: string; data?: Record<string, unknown> }[] = [];
    const hass = {
      states: {
        "media_player.arzi": { entity_id: "media_player.arzi", state: "idle", attributes: {} },
      },
      callWS: (msg: WsMsg) => {
        ws.push(msg);
        return Promise.resolve(browseResult);
      },
      callService: (_d: string, service: string, data?: Record<string, unknown>) => {
        calls.push({ service, data });
        return Promise.resolve();
      },
    } as unknown as HomeAssistant;
    const backend = new LmsHaBackend(["media_player.arzi"], "http://ha");
    backend.updateHass(hass);
    return { backend, ws, calls };
  };

  it("browse(Wurzel) ruft media_player/browse_media ohne content_id und mappt children", async () => {
    const { backend, ws } = mk({
      title: "root",
      media_content_type: "library",
      media_content_id: "",
      children: [
        {
          title: "Apps",
          media_class: "app",
          media_content_type: "apps",
          media_content_id: "apps",
          can_expand: true,
        },
      ],
    });
    const items = await backend.browse();
    expect(ws[0]).toEqual({ type: "media_player/browse_media", entity_id: "media_player.arzi" });
    expect(items).toHaveLength(1);
    expect(items[0].name).toBe("Apps");
    expect(items[0].media_type).toBe("folder");
  });

  it("playMedia dekodiert uri → media_player.play_media mit enqueue + frischer Queue-Poll", async () => {
    const { backend, calls } = mk({ title: "x", media_content_type: "", media_content_id: "" });
    await backend.playMedia(
      nsId("media_player.arzi"),
      encodeMedia("app-spotty", "spotify:track:1"),
      "replace",
    );
    // Erster Call = play_media; danach sofortiger call_query status (Queue-Tab zieht nach).
    expect(calls[0]).toEqual({
      service: "play_media",
      data: {
        entity_id: "media_player.arzi",
        media_content_id: "spotify:track:1",
        media_content_type: "app-spotty",
        enqueue: "replace",
      },
    });
    expect(calls[1]).toEqual({
      service: "call_query",
      data: {
        entity_id: "media_player.arzi",
        command: "status",
        parameters: ["0", "999", "tags:acdgKlNuxJ"],
      },
    });
  });
});

describe("parseQueueLoop", () => {
  const qr = {
    playlist_cur_index: "1",
    playlist_loop: [
      { "playlist index": 0, title: "A", artist: "AA", album: "AlA", duration: 100 },
      { "playlist index": 1, title: "B", artist: "BB", duration: "200.5" },
      { "playlist index": 2, url: "http://stream" }, // ohne title → url als Name
    ],
  };
  it("mappt playlist_loop → QueueItems mit Index als queue_item_id", () => {
    const { items, currentIndex } = parseQueueLoop(qr, "media_player.arzi");
    expect(currentIndex).toBe(1);
    expect(items).toHaveLength(3);
    expect(items[0]).toMatchObject({
      queue_id: nsId("media_player.arzi"),
      queue_item_id: "0",
      name: "A",
      duration: 100,
    });
    expect(items[0].media_item?.artists?.[0].name).toBe("AA");
    expect(items[1].duration).toBeCloseTo(200.5);
    expect(items[2].name).toBe("http://stream");
  });
  it("ohne playlist_loop → leer / null", () => {
    expect(parseQueueLoop(undefined, "x")).toEqual({ items: [], currentIndex: null });
    expect(parseQueueLoop({}, "x")).toEqual({ items: [], currentIndex: null });
  });
});

describe("mapHaQueue: current_index/items aus query_result", () => {
  it("liest cur_index und Länge", () => {
    const q = mapHaQueue(
      st("playing", {
        media_title: "B",
        query_result: {
          playlist_cur_index: 2,
          playlist_loop: [{ title: "A" }, { title: "B" }, { title: "C" }],
        },
      }),
      "http://ha",
    );
    expect(q.current_index).toBe(2);
    expect(q.items).toBe(3);
  });
  it("ohne query_result → current_index null, items 0", () => {
    const q = mapHaQueue(st("playing", { media_title: "B" }), "http://ha");
    expect(q.current_index).toBeNull();
    expect(q.items).toBe(0);
  });
});

describe("Queue-Editing über squeezebox.call_method", () => {
  type Call = { domain: string; service: string; data?: Record<string, unknown> };
  const mk = () => {
    const calls: Call[] = [];
    const hass = {
      states: {
        "media_player.arzi": {
          entity_id: "media_player.arzi",
          state: "playing",
          attributes: {
            query_result: {
              playlist_cur_index: 0,
              playlist_loop: [{ title: "A" }, { title: "B" }, { title: "C" }],
            },
          },
        },
      },
      entities: { "media_player.arzi": { platform: "squeezebox" } },
      callService: (domain: string, service: string, data?: Record<string, unknown>) => {
        calls.push({ domain, service, data });
        return Promise.resolve();
      },
    } as unknown as HomeAssistant;
    const backend = new LmsHaBackend(["media_player.arzi"], "http://ha");
    backend.updateHass(hass);
    return { backend, calls };
  };
  const sqz = (command: string, parameters: unknown[]) => ({
    domain: "squeezebox",
    service: "call_method",
    data: {
      entity_id: "media_player.arzi",
      command: "playlist",
      parameters: [command, ...parameters],
    },
  });

  it("getQueueItems liest die aktuelle query_result-Queue (reiner Read)", async () => {
    const { backend, calls } = mk();
    const items = await backend.getQueueItems(nsId("media_player.arzi"));
    expect(items.map((i) => i.name)).toEqual(["A", "B", "C"]);
    expect(calls).toEqual([]); // KEIN call_query als Seiteneffekt
  });

  it("moveQueueItem: Ziel = Quelle + posShift → playlist move", async () => {
    const { backend, calls } = mk();
    await backend.moveQueueItem(nsId("media_player.arzi"), "2", -1);
    expect(calls[0]).toEqual(sqz("move", ["2", "1"]));
    // danach wird frische Queue angestoßen
    expect(calls[1]).toMatchObject({ service: "call_query", domain: "squeezebox" });
  });

  it("deleteQueueItem → playlist delete <index>", async () => {
    const { backend, calls } = mk();
    await backend.deleteQueueItem(nsId("media_player.arzi"), "1");
    expect(calls[0]).toEqual(sqz("delete", ["1"]));
  });

  it("playIndex → playlist index <index>", async () => {
    const { backend, calls } = mk();
    await backend.playIndex(nsId("media_player.arzi"), 2);
    expect(calls[0]).toEqual(sqz("index", ["2"]));
  });

  it("setActivePlayer(LMS) stößt sofort call_query status an", () => {
    const { backend, calls } = mk();
    backend.setActivePlayer(nsId("media_player.arzi"));
    expect(calls[0]).toEqual({
      domain: "squeezebox",
      service: "call_query",
      data: {
        entity_id: "media_player.arzi",
        command: "status",
        parameters: ["0", "999", "tags:acdgKlNuxJ"],
      },
    });
    backend.disconnect(); // Poll-Timer stoppen (sonst offener Interval im Test)
  });
});

describe("Degradations-UX: Queue nur für squeezebox-Entities", () => {
  const mkHass = (platform: string | undefined, withService = true) => {
    const calls: { domain: string; service: string }[] = [];
    const hass = {
      states: { "media_player.x": { entity_id: "media_player.x", state: "idle", attributes: {} } },
      entities: platform ? { "media_player.x": { platform } } : {},
      services: withService ? { squeezebox: { call_query: {}, call_method: {} } } : {},
      callService: (domain: string, service: string) => {
        calls.push({ domain, service });
        return Promise.resolve();
      },
    } as unknown as HomeAssistant;
    const backend = new LmsHaBackend(["media_player.x"], "http://ha");
    backend.updateHass(hass);
    return { backend, calls };
  };

  it("squeezebox-Entity → queue-Feature + call_query beim Aktivieren", async () => {
    const { backend, calls } = mkHass("squeezebox");
    const players = await backend.getPlayers();
    expect(players[0].supported_features).toContain("queue");
    backend.setActivePlayer(nsId("media_player.x"));
    expect(calls.some((c) => c.domain === "squeezebox" && c.service === "call_query")).toBe(true);
    backend.disconnect();
  });

  it("Nicht-squeezebox-Entity → kein queue-Feature, kein call_query", async () => {
    const { backend, calls } = mkHass("cast");
    const players = await backend.getPlayers();
    expect(players[0].supported_features).not.toContain("queue");
    backend.setActivePlayer(nsId("media_player.x"));
    expect(calls).toEqual([]);
    backend.disconnect();
  });

  it("Plattform unbekannt → Fallback auf globale squeezebox-Service-Existenz", async () => {
    expect((await mkHass(undefined, true).backend.getPlayers())[0].supported_features).toContain(
      "queue",
    );
    expect(
      (await mkHass(undefined, false).backend.getPlayers())[0].supported_features,
    ).not.toContain("queue");
  });
});

describe("entitySignature", () => {
  it("ändert sich bei relevanter Attribut-Änderung", () => {
    const a = entitySignature(st("playing", { media_title: "A" }));
    const b = entitySignature(st("playing", { media_title: "B" }));
    expect(a).not.toBe(b);
  });
  it("bleibt gleich bei irrelevanter Änderung", () => {
    const a = entitySignature(st("playing", { media_title: "A", irrelevant: 1 }));
    const b = entitySignature(st("playing", { media_title: "A", irrelevant: 2 }));
    expect(a).toBe(b);
  });
  it("undefined → Platzhalter", () => {
    expect(entitySignature(undefined)).toBe("∅");
  });
});

describe("Globale Suche / MA-Player über HA", () => {
  const mkHass = (platform: string) => {
    const calls: { domain: string; service: string; data?: Record<string, unknown> }[] = [];
    const hass = {
      states: { "media_player.x": { entity_id: "media_player.x", state: "idle", attributes: {} } },
      entities: { "media_player.x": { platform } },
      services: { squeezebox: { call_query: {}, call_method: {} } },
      callService: (domain: string, service: string, data?: Record<string, unknown>) => {
        calls.push({ domain, service, data });
        return Promise.resolve();
      },
    } as unknown as HomeAssistant;
    const backend = new LmsHaBackend(["media_player.x"], "http://ha");
    backend.updateHass(hass);
    return { backend, calls };
  };

  it("isMassEntity erkennt die Plattform music_assistant", () => {
    expect(mkHass("music_assistant").backend.isMassEntity(nsId("media_player.x"))).toBe(true);
    expect(mkHass("squeezebox").backend.isMassEntity(nsId("media_player.x"))).toBe(false);
  });

  it("playMedia spielt rohe MA-URI auf MA-Entity direkt (ohne Queue-Poll)", async () => {
    const { backend, calls } = mkHass("music_assistant");
    await backend.playMedia(nsId("media_player.x"), "spotify--abc://album/1", "replace");
    expect(calls).toEqual([
      {
        domain: "media_player",
        service: "play_media",
        data: {
          entity_id: "media_player.x",
          media_content_id: "spotify--abc://album/1",
          media_content_type: "music",
          enqueue: "replace",
        },
      },
    ]);
  });

  it("playMedia lehnt rohe URI auf Squeezebox ab", async () => {
    const { backend } = mkHass("squeezebox");
    await expect(
      backend.playMedia(nsId("media_player.x"), "spotify--abc://album/1", "play"),
    ).rejects.toThrow();
  });

  it("canGlobalSearch nur für aktive Squeezebox", () => {
    const sq = mkHass("squeezebox").backend;
    expect(sq.canGlobalSearch()).toBe(false); // kein Player aktiv
    sq.setActivePlayer(nsId("media_player.x"));
    expect(sq.canGlobalSearch()).toBe(true);
    sq.disconnect();
    const ma = mkHass("music_assistant").backend;
    ma.setActivePlayer(nsId("media_player.x"));
    expect(ma.canGlobalSearch()).toBe(false);
    ma.disconnect();
  });
});
