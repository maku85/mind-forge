// Symbol-digit substitution (after the WAIS Digit Symbol / Coding subtest and the SDMT):
// a key pairs nine abstract symbols with the digits 1-9; the player gives the digit
// for each symbol shown, as many as possible in a fixed time.

export const SYMBOL_COUNT = 9;

/**
 * key[symbol] = digit (1-9). Reshuffled every game so the pairs cannot be
 * learned across sessions, which would turn a speed test into a memory test.
 */
export function makeKey(random: () => number = Math.random): number[] {
  const digits = Array.from({ length: SYMBOL_COUNT }, (_, i) => i + 1);
  for (let i = digits.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [digits[i], digits[j]] = [digits[j], digits[i]];
  }
  return digits;
}

/** Next symbol index, never the same one twice in a row */
export function nextSymbol(previous: number | null, random: () => number = Math.random): number {
  const pick = Math.floor(random() * (SYMBOL_COUNT - (previous === null ? 0 : 1)));
  return previous !== null && pick >= previous ? pick + 1 : pick;
}

// shortcut: 60 correct a minute = 100 is a guess for tapping on a keypad, not a norm;
// recalibrate once there are real scores to look at
const TARGET_PER_MINUTE = 60;

export function symbolDigitMetrics(correct: number, errors: number, durationMs: number) {
  const minutes = durationMs / 60000;
  const perMinute = minutes > 0 ? correct / minutes : 0;
  const attempts = correct + errors;
  return {
    total: Math.min(100, Math.round((perMinute / TARGET_PER_MINUTE) * 100)),
    correctPerMinute: Math.round(perMinute),
    correct,
    errors,
    accuracy: attempts > 0 ? Math.round((correct / attempts) * 100) : 0,
  };
}
