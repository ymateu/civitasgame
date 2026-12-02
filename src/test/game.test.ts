import { describe, expect, it } from "vitest";
import { checkEnding, INITIAL_STATS, EVENTS, diffStats, nextEvent, scheduleFollowUp, electionEnding, electionVotes, CAMPAIGNS, pickEvent } from "@/game/data";

describe("game rules", () => {
  it("has at least 30 events", () => expect(EVENTS.length).toBeGreaterThanOrEqual(30));
  it("impeaches with very low approval", () => expect(checkEnding({ ...INITIAL_STATS, aprovacao: 3 }, 10)).toBe("impeachment"));
  it("goes to election instead of ending after 4 years", () => expect(checkEnding(INITIAL_STATS, 48)).toBeNull());
  it("loses reelection under 50% of votes", () => expect(electionEnding(INITIAL_STATS, 49)).toBe("cumprido"));
  it("wins reelection at 50%+", () => expect(electionEnding(INITIAL_STATS, 50)).toBe("reeleito"));
  it("dirty campaign backfires on a bad roll", () => {
    const suja = CAMPAIGNS.find((c) => c.id === "suja")!;
    expect(electionVotes(INITIAL_STATS, suja, 0.5, 0.1)).toBeLessThan(electionVotes(INITIAL_STATS, suja, 0.5, 0.9));
  });
  it("every follow-up points to a chained event", () => {
    for (const e of EVENTS) for (const c of e.choices) if (c.followUp) expect(EVENTS.find((x) => x.id === c.followUp!.event)?.chained).toBe(true);
  });
  it("a due consequence comes before random events", () => {
    const q = scheduleFollowUp([], { event: "ponte_desaba", delay: [2, 2] }, 10);
    expect(nextEvent(INITIAL_STATS, [], q, 11).event.id).not.toBe("ponte_desaba");
    const r = nextEvent(INITIAL_STATS, [], q, 12);
    expect(r.event.id).toBe("ponte_desaba");
    expect(r.pending).toEqual([]);
  });
  it("chained events never appear at random", () => {
    for (let i = 0; i < 300; i++) expect(pickEvent(INITIAL_STATS, []).chained).toBeFalsy();
  });
  it("continues mid-term", () => expect(checkEnding(INITIAL_STATS, 20)).toBeNull());
  it("reports only the stats that moved", () =>
    expect(diffStats({ ...INITIAL_STATS, economia: 50 }, { ...INITIAL_STATS, economia: 57, saude: 44 })).toEqual({ economia: 7, saude: -6 }));
  it("reports nothing when no stat moved", () => expect(diffStats(INITIAL_STATS, { ...INITIAL_STATS })).toEqual({}));
});
