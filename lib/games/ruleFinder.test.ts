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

  it("counts sorting by the previous rule as perseverative", () => {
    let state = INITIAL_STATE;
    for (let i = 0; i < RUN_TO_SWITCH; i++) state = sortCard(state, card, 0).state;
    // Rule is now shape (key 1); key 0 still matches the retired colour rule
    state = sortCard(state, card, 0).state;
    expect(state.perseverativeErrors).toBe(1);
    // Key 3 matches nothing: an error, but not perseverative
    state = sortCard(state, card, 3).state;
    expect(state.perseverativeErrors).toBe(1);
  });
});

describe("finalMetrics", () => {
  it("scores a perfect run as 100", () => {
    let state = INITIAL_STATE;
    for (let i = 0; i < 30; i++) {
      const c: Card = { color: 0, shape: 1, count: 2 };
      state = sortCard(state, c, c[currentRule(state)]).state;
    }
    expect(finalMetrics(state)).toMatchObject({ total: 100, accuracy: 100, categoriesCompleted: 6, perseverativeErrors: 0 });
  });
});
