import { describe, expect, it } from "vitest";
import { checkEnding, INITIAL_STATS, EVENTS, diffStats } from "@/game/data";

describe("game rules", () => {
  it("has at least 30 events", () => expect(EVENTS.length).toBeGreaterThanOrEqual(30));
  it("impeaches with very low approval", () => expect(checkEnding({ ...INITIAL_STATS, aprovacao: 3 }, 10)).toBe("impeachment"));
  it("ends after 4 years", () => expect(checkEnding(INITIAL_STATS, 48)).toBe("cumprido"));
  it("continues mid-term", () => expect(checkEnding(INITIAL_STATS, 20)).toBeNull());
  it("reports only the stats that moved", () =>
    expect(diffStats({ ...INITIAL_STATS, economia: 50 }, { ...INITIAL_STATS, economia: 57, saude: 44 })).toEqual({ economia: 7, saude: -6 }));
  it("reports nothing when no stat moved", () => expect(diffStats(INITIAL_STATS, { ...INITIAL_STATS })).toEqual({}));
});
