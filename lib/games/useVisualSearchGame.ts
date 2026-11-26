"use client";

import { useState, useCallback, } from "react";

export type VisualSearchStatus = "idle" | "playing" | "finished";

export type SearchShape = "circle" | "square";

export interface GridItem {
  id: number;
  shape: SearchShape;
  isTarget: boolean;
  color: string;
}

const SEARCH_COLORS = ["bg-blue-500", "bg-orange-500"];
const SEARCH_SHAPES: SearchShape[] = ["circle", "square"];

/**
 * Conjunction search (Treisman & Gelade, 1980): the target is the only item with
 * its colour AND shape; every distractor shares exactly one of the two, so the
 * target does not pop out and has to be searched for item by item.
 */
export function buildConjunctionGrid(itemsCount: number, random: () => number = Math.random) {
  const targetColor = SEARCH_COLORS[Math.floor(random() * 2)];
  const otherColor = SEARCH_COLORS.find(c => c !== targetColor) as string;
  const targetShape = SEARCH_SHAPES[Math.floor(random() * 2)];
  const otherShape = SEARCH_SHAPES.find(s => s !== targetShape) as SearchShape;
  // Half of each distractor kind, then a shuffle: a fixed layout would let the
  // target stand out as a break in the pattern, which is pop-out again
  const kinds: Omit<GridItem, "id">[] = Array.from({ length: itemsCount }, (_, i) => {
    if (i === 0) return { shape: targetShape, color: targetColor, isTarget: true };
    return i % 2 === 0
      ? { shape: otherShape, color: targetColor, isTarget: false }
      : { shape: targetShape, color: otherColor, isTarget: false };
  });
  for (let i = kinds.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [kinds[i], kinds[j]] = [kinds[j], kinds[i]];
  }
  const items: GridItem[] = kinds.map((kind, id) => ({ ...kind, id }));
  return { items, target: { shape: targetShape, color: targetColor } };
}

export interface VisualSearchOptions {
  itemsCount?: number;
  roundsCount?: number;
}

export function useVisualSearchGame(options: VisualSearchOptions = {}) {
  const { itemsCount = 12, roundsCount = 8 } = options;

  const [status, setStatus] = useState<VisualSearchStatus>("idle");
  const [currentRound, setCurrentRound] = useState(0);
  const [grid, setGrid] = useState<GridItem[]>([]);
  const [target, setTarget] = useState<{ shape: SearchShape; color: string } | null>(null);
  const [roundStartTime, setRoundStartTime] = useState(0);
  const [results, setResults] = useState<{ rt: number; correct: boolean }[]>([]);
  const [feedback, setFeedback] = useState<{ show: boolean; correct: boolean } | null>(null);

  const generateGrid = useCallback(() => {
    const { items, target } = buildConjunctionGrid(itemsCount);
    setGrid(items);
    setTarget(target);
    setRoundStartTime(Date.now());
  }, [itemsCount]);

  const startGame = useCallback(() => {
    setResults([]);
    setCurrentRound(0);
    setStatus("playing");
    generateGrid();
  }, [generateGrid]);

  const handleItemClick = useCallback((item: GridItem) => {
    if (status !== "playing" || feedback?.show) return;

    const rt = Date.now() - roundStartTime;
    const isCorrect = item.isTarget;

    setFeedback({ show: true, correct: isCorrect });
    setResults(prev => [...prev, { rt, correct: isCorrect }]);

    setTimeout(() => {
      setFeedback(null);
      if (currentRound + 1 < roundsCount) {
        setCurrentRound(prev => prev + 1);
        generateGrid();
      } else {
        setStatus("finished");
      }
    }, 600);
  }, [status, feedback, roundStartTime, currentRound, roundsCount, generateGrid]);

  const getFinalMetrics = useCallback(() => {
    const correctAnswers = results.filter(r => r.correct);
    const avgRt = correctAnswers.length > 0 
      ? correctAnswers.reduce((acc, r) => acc + r.rt, 0) / correctAnswers.length 
      : 0;
    const accuracy = (correctAnswers.length / roundsCount) * 100;
    
    // Score calculation: Base 100, penalized by RT and accuracy
    // Max points if accuracy is 100% and avg RT < 1s
    const speedScore = Math.max(0, 100 - (avgRt / 20)); // -1 point every 20ms
    const finalScore = Math.round((accuracy * 0.7) + (speedScore * 0.3));

    return {
      accuracy,
      averageResponseTime: Math.round(avgRt),
      total: Math.max(0, Math.min(100, finalScore)),
      correctCount: correctAnswers.length,
      totalCount: roundsCount
    };
  }, [results, roundsCount]);

  return {
    status,
    currentRound,
    grid,
    target,
    feedback,
    startGame,
    handleItemClick,
    getFinalMetrics,
    roundsCount
  };
}
