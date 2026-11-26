import { describe, expect, it } from "vitest";
import { buildRoutineSequence } from "./useDailyRoutineAdvanced";
import { gamesRegistry } from "@/games";
import type { CognitiveProfile, DailySession } from "./storage";

const profile = (scores: Partial<CognitiveProfile>): CognitiveProfile => ({
  memory: 0, attention: 0, inhibition: 0, flexibility: 0, processingSpeed: 0,
  details: {}, lastUpdated: "", ...scores,
});

const categoryOf = (id: string) => gamesRegistry.find(g => g.id === id)?.category;
const first = () => 0; // always picks the first game of each category

describe("buildRoutineSequence", () => {
  it("leaves out the strongest of the five domains", () => {
    const p = profile({ memory: 40, attention: 50, inhibition: 60, flexibility: 70, processingSpeed: 95 });
    expect(buildRoutineSequence([], p, first).map(g => categoryOf(g.id))).not.toContain("speed");
  });

  it("picks one game from each of the 4 categories for a new user", () => {
    const seq = buildRoutineSequence([], null, first);
    expect(seq.map(g => categoryOf(g.id)).sort()).toEqual(["attention", "flexibility", "inhibition", "memory"]);
  });

  it("never picks delayed-recall, which the session appends itself (regression)", () => {
    // random() close to 1 picks the last game of each category; delayed-recall is the last memory game
    const seq = buildRoutineSequence([], null, () => 0.99);
    expect(seq.map(g => g.id)).not.toContain("delayed-recall");
  });

  it("still has 4 games when processing speed is the weakest domain (regression)", () => {
    const p = profile({ memory: 80, attention: 80, inhibition: 80, flexibility: 80, processingSpeed: 5 });
    expect(buildRoutineSequence([], p, first)).toHaveLength(4);
  });

  it("sets the target 5 points above the domain average, capped at 100", () => {
    const p = profile({ memory: 98, attention: 50, inhibition: 50, flexibility: 50, processingSpeed: 99 });
    const targets = Object.fromEntries(buildRoutineSequence([], p, first).map(g => [categoryOf(g.id), g.targetScore]));
    expect(targets.memory).toBe(100);
    expect(targets.attention).toBe(55);
  });

  it("maps domain average to difficulty", () => {
    const p = profile({ memory: 90, attention: 70, inhibition: 50, flexibility: 70, processingSpeed: 99 });
    const difficulty = Object.fromEntries(
      buildRoutineSequence([], p, first).map(g => [categoryOf(g.id), g.options.difficulty]),
    );
    expect(difficulty).toMatchObject({ memory: "hard", attention: "medium", inhibition: "easy" });
  });

  it("falls back to history averages when there is no profile", () => {
    const history: DailySession[] = [
      { date: "", totalScore: 0, gameScores: { stroop: 40 }, gameMetrics: {} },
      { date: "", totalScore: 0, gameScores: { "go-no-go": 60 }, gameMetrics: {} },
    ];
    const inhibition = buildRoutineSequence(history, null, first).find(g => categoryOf(g.id) === "inhibition");
    expect(inhibition?.targetScore).toBe(55);
  });
});
