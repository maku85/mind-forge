"use client";

import { useState, useCallback, useEffect, useRef } from "react";

export type VisualSearchStatus = "idle" | "playing" | "finished";

export interface GridItem {
  id: number;
  type: string;
  isTarget: boolean;
  color: string;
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
  const [roundStartTime, setRoundStartTime] = useState(0);
  const [results, setResults] = useState<{ rt: number; correct: boolean }[]>([]);
  const [feedback, setFeedback] = useState<{ show: boolean; correct: boolean } | null>(null);

  const generateGrid = useCallback(() => {
    const items: GridItem[] = [];
    const targetIndex = Math.floor(Math.random() * itemsCount);
    
    // Choose shapes/colors based on complexity
    const colors = ["bg-blue-500", "bg-red-500", "bg-emerald-500", "bg-amber-500", "bg-purple-500"];
    const targetColor = colors[Math.floor(Math.random() * colors.length)];
    let distractorColor = colors[Math.floor(Math.random() * colors.length)];
    while (distractorColor === targetColor) {
      distractorColor = colors[Math.floor(Math.random() * colors.length)];
    }

    for (let i = 0; i < itemsCount; i++) {
       const isTarget = i === targetIndex;
       items.push({
         id: i,
         type: "circle", // Could vary by complexity
         isTarget,
         color: isTarget ? targetColor : distractorColor
       });
    }
    setGrid(items);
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
    feedback,
    startGame,
    handleItemClick,
    getFinalMetrics,
    roundsCount
  };
}
