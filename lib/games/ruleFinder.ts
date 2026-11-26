// Card-sorting task modelled on the Wisconsin Card Sorting Test: the player sorts
// each card onto one of four key cards; the sorting rule is hidden and changes
// after a run of correct answers without warning.

export type Dimension = "color" | "shape" | "count";

/** Each attribute is an index 0-3; key card i has colour i, shape i and i+1 items */
export type Card = Record<Dimension, number>;

export const KEY_CARDS: Card[] = [0, 1, 2, 3].map((i) => ({ color: i, shape: i, count: i }));
export const RULE_ORDER: Dimension[] = ["color", "shape", "count"];
/** Consecutive correct sorts before the rule silently changes */
export const RUN_TO_SWITCH = 5;

export type RuleFinderState = {
  ruleIndex: number;
  streak: number;
  categoriesCompleted: number;
  trials: number;
  correct: number;
  perseverativeErrors: number;
  /** Errors since the last rule change: the first one is how the player learns of the change */
  errorsSinceSwitch: number;
};

export const INITIAL_STATE: RuleFinderState = {
  ruleIndex: 0,
  streak: 0,
  categoriesCompleted: 0,
  trials: 0,
  correct: 0,
  perseverativeErrors: 0,
  errorsSinceSwitch: 0,
};

/**
 * Colour, shape and count each point to a different key card, so every answer
 * reveals exactly which rule the player applied.
 */
export function makeCard(random: () => number = Math.random): Card {
  const order = [0, 1, 2, 3];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return { color: order[0], shape: order[1], count: order[2] };
}

export function currentRule(state: RuleFinderState): Dimension {
  return RULE_ORDER[state.ruleIndex % RULE_ORDER.length];
}

export function sortCard(state: RuleFinderState, card: Card, keyIndex: number): { state: RuleFinderState; correct: boolean } {
  const rule = currentRule(state);
  const correct = card[rule] === keyIndex;
  // Perseveration: still sorting by the retired rule after being told it is wrong.
  // The first error after a change is unavoidable, so it does not count.
  const previousRule = state.categoriesCompleted > 0 ? RULE_ORDER[(state.ruleIndex - 1) % RULE_ORDER.length] : null;
  const perseverative =
    !correct && previousRule !== null && state.errorsSinceSwitch > 0 && card[previousRule] === keyIndex;

  const streak = correct ? state.streak + 1 : 0;
  const switched = streak === RUN_TO_SWITCH;

  return {
    correct,
    state: {
      ruleIndex: switched ? state.ruleIndex + 1 : state.ruleIndex,
      streak: switched ? 0 : streak,
      categoriesCompleted: state.categoriesCompleted + (switched ? 1 : 0),
      trials: state.trials + 1,
      correct: state.correct + (correct ? 1 : 0),
      perseverativeErrors: state.perseverativeErrors + (perseverative ? 1 : 0),
      errorsSinceSwitch: switched ? 0 : state.errorsSinceSwitch + (correct ? 0 : 1),
    },
  };
}

export function finalMetrics(state: RuleFinderState) {
  const accuracy = state.trials > 0 ? (state.correct / state.trials) * 100 : 0;
  // Even a perfect player makes one error per rule change, so score against what is achievable
  const maxCorrect = state.trials - Math.floor(state.trials / (RUN_TO_SWITCH + 1));
  const maxCategories = Math.floor((state.trials + 1) / (RUN_TO_SWITCH + 1));
  const correctScore = maxCorrect > 0 ? Math.min(1, state.correct / maxCorrect) * 100 : 0;
  const categoryScore = maxCategories > 0 ? Math.min(1, state.categoriesCompleted / maxCategories) * 100 : 0;
  return {
    total: Math.round(correctScore * 0.5 + categoryScore * 0.5),
    accuracy: Math.round(accuracy),
    categoriesCompleted: state.categoriesCompleted,
    perseverativeErrors: state.perseverativeErrors,
  };
}
