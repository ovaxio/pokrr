import { describe, expect, it } from "vitest";
import { shouldAutoReconnect } from "@/lib/reconnectPolicy";
import { JOIN_TIMEOUT_CLOSE_CODE, ROOM_EXPIRED_CLOSE_CODE } from "../../../party/types";

// Diagnostic quota du 2026-12-03 : un onglet caché ne doit pas tenir une salle active
// en se reconnectant sans que personne ne regarde.
describe("shouldAutoReconnect", () => {
  it("ne se reconnecte jamais sur une salle expirée (4001)", () => {
    expect(shouldAutoReconnect(ROOM_EXPIRED_CLOSE_CODE, "visible")).toBe(false);
    expect(shouldAutoReconnect(ROOM_EXPIRED_CLOSE_CODE, "hidden")).toBe(false);
  });

  it("se reconnecte sur 4002 et les codes réseau quand l'onglet est visible", () => {
    expect(shouldAutoReconnect(JOIN_TIMEOUT_CLOSE_CODE, "visible")).toBe(true);
    expect(shouldAutoReconnect(1006, "visible")).toBe(true);
    expect(shouldAutoReconnect(1011, "visible")).toBe(true);
  });

  it("ne boucle pas sur 4002 quand l'onglet est caché", () => {
    expect(shouldAutoReconnect(JOIN_TIMEOUT_CLOSE_CODE, "hidden")).toBe(false);
    expect(shouldAutoReconnect(1006, "hidden")).toBe(false);
  });
});
