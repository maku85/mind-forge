import { describe, expect, it } from "vitest";
import { computeCognitiveProfile, getRating } from "./computeCognitiveProfile";
import type { DailySession } from "./storage";

const session = (
  gameScores: Record<string, number>,
  gameMetrics: Record<string, Record<string, number>> = {},
): DailySession => ({ date: "2026-01-01T00:00:00.000Z", totalScore: 0, gameScores, gameMetrics });

describe("computeCognitiveProfile", () => {
  it("returns an all-zero profile without sessions", () => {
    const p = computeCognitiveProfile([]);
    expect([p.memory, p.attention, p.inhibition, p.flexibility, p.processingSpeed]).toEqual([0, 0, 0, 0, 0]);
  });

  it("does not inflate low memory-sequence scores (regression)", () => {
    // 17/100 used to be mistaken for a raw level and rescaled to 100
    const p = computeCognitiveProfile([session({ "memory-sequence": 17 })]);
    expect(p.memory).toBe(17);
  });

  it("weights memory 40% delayed recall, 30% n-back, 30% sequence", () => {
    const p = computeCognitiveProfile([session({ "delayed-recall": 100, "n-back": 50, "memory-sequence": 0 })]);
    expect(p.memory).toBe(55);
  });

  it("averages each game over the 7 most recent sessions only", () => {
    const recent = Array.from({ length: 7 }, () => session({ stroop: 80, "go-no-go": 80 }));
    const oldest = session({ stroop: 0, "go-no-go": 0 });
    expect(computeCognitiveProfile([...recent, oldest]).inhibition).toBe(80);
  });

  it("does not let an unplayed game drag its domain down (regression)", () => {
    // A daily session plays one game per domain
    const p = computeCognitiveProfile([session({ "visual-search": 98, stroop: 100, "rule-finder": 100 })]);
    expect(p).toMatchObject({ attention: 98, inhibition: 100, flexibility: 100 });
  });

  it("re-weights memory over the memory games that were played", () => {
    // 0.4 * 100 + 0.3 * 50, divided by 0.7
    const p = computeCognitiveProfile([session({ "delayed-recall": 100, "n-back": 50 })]);
    expect(p.memory).toBe(Math.round((0.4 * 100 + 0.3 * 50) / 0.7));
  });

  it("measures processing speed from the speed games only", () => {
    const p = computeCognitiveProfile([
      session({ "rapid-categorization": 40, "symbol-digit": 80, stroop: 90 }, { stroop: { avgResponseTime: 300 } }),
    ]);
    expect(p.processingSpeed).toBe(60);
    // no speed game played: not measured, rather than guessed from other games
    expect(computeCognitiveProfile([session({ stroop: 90 })]).processingSpeed).toBe(0);
  });

  it("counts a played game that scored 0", () => {
    expect(computeCognitiveProfile([session({ "visual-search": 0, "sustained-attention": 80 })]).attention).toBe(40);
  });

  it("takes details from the newest session (index 0)", () => {
    const p = computeCognitiveProfile([session({ stroop: 90 }), session({ stroop: 10 })]);
    expect(p.details.stroop.score).toBe(90);
  });
});

describe("getRating", () => {
  it.each([
    [90, "Elite"],
    [75, "Advanced"],
    [60, "Solid"],
    [40, "Developing"],
    [39, "Beginner"],
  ])("%i → %s", (score, rating) => {
    expect(getRating(score)).toBe(rating);
  });
});
