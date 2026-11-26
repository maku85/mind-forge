import { describe, expect, it } from "vitest";
import { buildConjunctionGrid } from "./useVisualSearchGame";

describe("buildConjunctionGrid", () => {
  it("has exactly one target and every distractor shares exactly one feature with it", () => {
    for (let n = 0; n < 100; n++) {
      const { items, target } = buildConjunctionGrid(12);
      const both = items.filter(i => i.color === target.color && i.shape === target.shape);
      expect(both).toHaveLength(1);
      expect(both[0].isTarget).toBe(true);
      for (const d of items.filter(i => !i.isTarget)) {
        expect((d.color === target.color) !== (d.shape === target.shape)).toBe(true);
      }
    }
  });

  it("does not lay the distractors out in a fixed column pattern", () => {
    // With 4 columns, a fixed alternation makes every column uniform
    const uniformColumns = Array.from({ length: 50 }, () => {
      const { items } = buildConjunctionGrid(12);
      return [0, 1, 2, 3].every(col => {
        const column = items.filter(i => i.id % 4 === col && !i.isTarget);
        return column.every(i => i.color === column[0].color && i.shape === column[0].shape);
      });
    }).filter(Boolean).length;
    expect(uniformColumns).toBeLessThan(5);
  });

  it("always includes both kinds of distractor, so colour alone or shape alone never finds the target", () => {
    const { items, target } = buildConjunctionGrid(12);
    expect(items.some(i => !i.isTarget && i.color === target.color)).toBe(true);
    expect(items.some(i => !i.isTarget && i.shape === target.shape)).toBe(true);
  });
});
