import { describe, expect, it } from "vitest";
import { calculateCompositeAccuracyScore } from "./scoring";

const base = { hits: 10, misses: 0, falseAlarms: 0, correctRejections: 5, reactionTimes: [] as number[] };

describe("calculateCompositeAccuracyScore", () => {
  it("scores a perfect run with no reaction times as 100", () => {
    expect(calculateCompositeAccuracyScore(base).total).toBe(100);
  });

  it("weights accuracy 40%, inhibition 45%, speed 15%", () => {
    const r = calculateCompositeAccuracyScore({ ...base, hits: 5, misses: 5, falseAlarms: 5, correctRejections: 5 });
    // 0.5 * 40 + 0.5 * 45 + 1 * 15
    expect(r.total).toBe(58);
    expect(r.accuracy).toBe(50);
    expect(r.inhibition).toBe(50);
  });

  it("drops the speed component to zero at 1.5x the target reaction time", () => {
    const r = calculateCompositeAccuracyScore({ ...base, reactionTimes: [1200, 1200], maxTargetReactionTimeMs: 800 });
    expect(r.avgReactionTimeMs).toBe(1200);
    expect(r.total).toBe(85);
  });

  it("never returns a negative total", () => {
    const r = calculateCompositeAccuracyScore({
      hits: 0, misses: 10, falseAlarms: 10, correctRejections: 0, reactionTimes: [5000],
    });
    expect(r.total).toBe(0);
  });
});
