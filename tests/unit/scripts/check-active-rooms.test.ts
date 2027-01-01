import { describe, expect, it } from "vitest";
import { assess, parseEnvFile, summarizeRooms, windowStart } from "../../../scripts/check-active-rooms.mjs";

const row = (name: string, minute: string, messages = 0) => ({
  dimensions: { name, datetimeMinute: minute },
  sum: { inboundWebsocketMsgCount: messages },
});

describe("windowStart", () => {
  it("recule de 12 min et tronque à la minute", () => {
    expect(windowStart(new Date("2026-10-28T16:10:45.123Z"))).toBe("2026-10-28T15:58:00Z");
  });
});

describe("summarizeRooms", () => {
  it("regroupe par salle et ignore la sonde", () => {
    const { rooms, probeLast } = summarizeRooms([
      row("__probe__", "2026-10-28T16:00:00Z", 2),
      row("AAAA", "2026-10-28T16:01:00Z", 1),
      row("AAAA", "2026-10-28T16:03:00Z", 2),
      row("BBBB", "2026-10-28T16:05:00Z"),
    ]);
    expect(probeLast).toBe("2026-10-28T16:00:00Z");
    expect(rooms).toEqual([
      { name: "BBBB", lastMinute: "2026-10-28T16:05:00Z", minutes: 1, messages: 0 },
      { name: "AAAA", lastMinute: "2026-10-28T16:03:00Z", minutes: 2, messages: 3 },
    ]);
  });

  it("compte une activité sans nom et ignore les lignes sans minute", () => {
    const { rooms } = summarizeRooms([row("", "2026-10-28T16:01:00Z", 9), { dimensions: {} }, null]);
    expect(rooms).toEqual([{ name: "(sans nom)", lastMinute: "2026-10-28T16:01:00Z", minutes: 1, messages: 9 }]);
  });
});

describe("assess", () => {
  const now = new Date("2026-10-28T16:10:00Z");
  const probe = row("__probe__", "2026-10-28T16:08:00Z", 2);

  it("conclut à l'absence de salle avec une sonde récente", () => {
    expect(assess([probe], now)).toEqual({ rooms: [], problem: null });
  });

  it("liste une salle active", () => {
    const { rooms, problem } = assess([probe, row("AAAA", "2026-10-28T16:07:00Z")], now);
    expect(problem).toBeNull();
    expect(rooms.map((r: { name: string }) => r.name)).toEqual(["AAAA"]);
  });

  it("refuse de conclure sans sonde, avec une sonde ancienne ou un résultat tronqué", () => {
    expect(assess([], now).problem).toContain("n'apparaît pas");
    expect(assess([row("__probe__", "2026-10-28T15:59:00Z")], now).problem).toContain("il y a 11 min");
    expect(assess(Array(2000).fill(probe), now).problem).toContain("tronqué");
  });
});

describe("parseEnvFile", () => {
  it("lit KEY=valeur, export et guillemets", () => {
    expect(parseEnvFile('# commentaire\nexport A="x y"\nCF_ANALYTICS_TOKEN=abc\n')).toEqual({
      A: "x y",
      CF_ANALYTICS_TOKEN: "abc",
    });
  });
});
