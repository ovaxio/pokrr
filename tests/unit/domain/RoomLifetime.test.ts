import { describe, expect, it } from "vitest";
import { RoomLifetime } from "../../../party/domain/RoomLifetime";

const H = 3_600_000;
const IDLE = 2 * H;

const evicted = (savedAt: number, now: number) => {
  const l = new RoomLifetime(IDLE, now);
  l.restore(savedAt);
  return l;
};

describe("RoomLifetime", () => {
  it("n'expire jamais une salle où personne n'a rejoint", () => {
    expect(new RoomLifetime(IDLE, 0).isExpired(10 * H)).toBe(false);
  });

  it("expire 2 h après la dernière action", () => {
    const l = new RoomLifetime(IDLE, 0);
    l.recordAction(H, true);
    l.takeUnsaved();
    expect([l.isExpired(3 * H - 1), l.isExpired(3 * H)]).toEqual([false, true]);
  });

  it("reste expirée après une éviction", () => {
    expect(evicted(0, 5 * H).isExpired(5 * H)).toBe(true);
  });

  it("un join après éviction ne repousse pas la coupure, une vraie action si", () => {
    const l = evicted(0, H);
    expect(l.recordAction(H, true)).toBe(false);
    expect(l.deadline()).toBe(IDLE);
    expect(l.recordAction(H, false)).toBe(true);
    expect(l.deadline()).toBe(H + IDLE);
    expect(l.recordAction(H + 1, true)).toBe(true);
  });

  it("écrit la première action, puis au plus une fois par minute", () => {
    const l = new RoomLifetime(IDLE, 0);
    l.recordAction(1000, true);
    expect(l.takeUnsaved()).toBe(1000);
    l.recordAction(30_000, false);
    expect(l.takeUnsaved()).toBeNull();
    l.recordAction(61_000, false);
    expect(l.takeUnsaved()).toBe(61_000);
  });

  it("une réouverture repart à neuf", () => {
    const l = evicted(0, 5 * H);
    l.reset(5 * H);
    expect(l.takeUnsaved()).toBe(5 * H);
    expect(l.isExpired(5 * H)).toBe(false);
    expect(l.recordAction(5 * H, true)).toBe(true);
  });

  it("calcule le délai restant avant effacement", () => {
    expect(evicted(H, 2 * H).retentionLeft(2 * H, 24 * H)).toBe(23 * H);
  });
});
