import { describe, expect, it } from "vitest";
import { INITIAL_STATE, RUN_TO_SWITCH, type Card, currentRule, finalMetrics, makeCard, sortCard } from "./ruleFinder";

describe("makeCard", () => {
  it("points colour, shape and count at three different key cards", () => {
    for (let i = 0; i < 200; i++) {
      const card = makeCard();
      expect(new Set([card.color, card.shape, card.count]).size).toBe(3);
    }
  });
});

describe("sortCard", () => {
  const card: Card = { color: 0, shape: 1, count: 2 };

  it("starts with colour as the rule", () => {
    expect(currentRule(INITIAL_STATE)).toBe("color");
    expect(sortCard(INITIAL_STATE, card, 0).correct).toBe(true);
    expect(sortCard(INITIAL_STATE, card, 1).correct).toBe(false);
  });

  it("switches rule silently after a run of correct sorts", () => {
    let state = INITIAL_STATE;
    for (let i = 0; i < RUN_TO_SWITCH; i++) state = sortCard(state, card, 0).state;
    expect(currentRule(state)).toBe("shape");
    expect(state.categoriesCompleted).toBe(1);
  });

  it("resets the run on an error", () => {
    let state = sortCard(INITIAL_STATE, card, 0).state;
    state = sortCard(state, card, 3).state;
    expect(state.streak).toBe(0);
  });

  it("counts the old rule as perseverative only after the player was told it is wrong", () => {
    let state = INITIAL_STATE;
    for (let i = 0; i < RUN_TO_SWITCH; i++) state = sortCard(state, card, 0).state;
    // Rule is now shape (key 1). First old-rule sort: unavoidable, not perseverative
    state = sortCard(state, card, 0).state;
    expect(state.perseverativeErrors).toBe(0);
    // Same again after the "wrong" feedback: perseverative
    state = sortCard(state, card, 0).state;
    expect(state.perseverativeErrors).toBe(1);
    // Key 3 matches nothing: an error, but not perseverative
    state = sortCard(state, card, 3).state;
    expect(state.perseverativeErrors).toBe(1);
  });
});

describe("finalMetrics", () => {
  it("gives 100 and no perseverative errors to an optimal player, who can only find a change by erring", () => {
    const dims = ["color", "shape", "count"] as const;
    let state = INITIAL_STATE;
    let hypothesis = 0;
    for (let i = 0; i < 30; i++) {
      const c = makeCard();
      const result = sortCard(state, c, c[dims[hypothesis]]);
      if (!result.correct) hypothesis = (hypothesis + 1) % 3;
      state = result.state;
    }
    expect(finalMetrics(state)).toMatchObject({ total: 100, perseverativeErrors: 0, categoriesCompleted: 5 });
  });

  it("penalises a player who never changes strategy", () => {
    let state = INITIAL_STATE;
    for (let i = 0; i < 30; i++) {
      const c = makeCard();
      state = sortCard(state, c, c.color).state;
    }
    const m = finalMetrics(state);
    expect(m.categoriesCompleted).toBe(1);
    expect(m.perseverativeErrors).toBeGreaterThan(15);
    expect(m.total).toBeLessThan(50);
  });
});
