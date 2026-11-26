import { describe, expect, it } from "vitest";
import { SYMBOL_COUNT, makeKey, nextSymbol, symbolDigitMetrics } from "./symbolDigit";

describe("makeKey", () => {
  it("pairs each symbol with a different digit from 1 to 9", () => {
    expect([...makeKey()].sort()).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });

  it("changes between games", () => {
    const keys = new Set(Array.from({ length: 20 }, () => makeKey().join("")));
    expect(keys.size).toBeGreaterThan(1);
  });
});

describe("nextSymbol", () => {
  it("never repeats the previous symbol and covers all the others", () => {
    const seen = new Set<number>();
    for (let i = 0; i < 500; i++) {
      const s = nextSymbol(4);
      expect(s).not.toBe(4);
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThan(SYMBOL_COUNT);
      seen.add(s);
    }
    expect(seen.size).toBe(SYMBOL_COUNT - 1);
  });

  it("can return any symbol at the start", () => {
    expect(nextSymbol(null, () => 0.999)).toBe(SYMBOL_COUNT - 1);
  });
});

describe("symbolDigitMetrics", () => {
  it("scores correct answers per minute against the target", () => {
    expect(symbolDigitMetrics(45, 0, 90000)).toMatchObject({ correctPerMinute: 30, total: 50, accuracy: 100 });
  });

  it("caps the score at 100 and does not count errors as progress", () => {
    expect(symbolDigitMetrics(200, 10, 60000).total).toBe(100);
    expect(symbolDigitMetrics(0, 30, 60000)).toMatchObject({ total: 0, accuracy: 0 });
  });
});
