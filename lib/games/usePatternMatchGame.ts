"use client";

import { useState, useCallback } from "react";

export type PatternMatchStatus = "idle" | "playing" | "finished";

export interface PatternElement {
  id: string;
  type: string; // circle, square, triangle, hexagon
  color: string;
}

export interface PatternMatchOptions {
  roundsCount?: number;
  difficulty?: 'easy' | 'medium' | 'hard';
}

export function usePatternMatchGame(options: PatternMatchOptions = {}) {
  const { roundsCount = 6, difficulty = 'easy' } = options;

  const [status, setStatus] = useState<PatternMatchStatus>("idle");
  const [currentRound, setCurrentRound] = useState(0);
  const [sequence, setSequence] = useState<PatternElement[]>([]);
  const [options_list, setOptionsList] = useState<PatternElement[]>([]);
  const [results, setResults] = useState<{ rt: number; correct: boolean }[]>([]);
  const [roundStartTime, setRoundStartTime] = useState(0);
  const [feedback, setFeedback] = useState<{ show: boolean; correct: boolean } | null>(null);

  const generateRound = useCallback(() => {
    const shapes = ["circle", "square", "triangle", "hexagon"];
    const colors = ["bg-blue-500", "bg-red-500", "bg-emerald-500", "bg-amber-500", "bg-purple-500"];
    
    // Determine pattern type based on difficulty
    const types = ["AB", "ABB", "ABC"];
    const patternType = types[Math.floor(Math.random() * (difficulty === 'easy' ? 2 : 3))];
    
    const elements: PatternElement[] = [];
    const baseElements: PatternElement[] = [];
    
    // Create base units
    const numBase = patternType === "ABC" ? 3 : 2;
    for (let i = 0; i < numBase; i++) {
      baseElements.push({
        id: `base-${i}`,
        type: shapes[Math.floor(Math.random() * shapes.length)],
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }

    // Build the full sequence (e.g., 4 or 6 elements)
    const seqLength = 6;
    for (let i = 0; i < seqLength; i++) {
        const baseIdx = patternType === "ABB" 
            ? (i % 3 === 0 ? 0 : 1) 
            : (i % numBase);
        elements.push({ ...baseElements[baseIdx], id: `seq-${i}` });
    }

    // Set the target (last element) and replace it in the sequence with a placeholder
    const target = { ...elements[seqLength - 1] };
    elements[seqLength - 1] = { ...target, type: "placeholder" };
    setSequence(elements);

    // Generate options including the correct one
    const wrong1 = {
        id: "opt-1",
        type: shapes[Math.floor(Math.random() * shapes.length)],
        color: colors[Math.floor(Math.random() * colors.length)]
    };
    const wrong2 = {
        id: "opt-2",
        type: shapes[Math.floor(Math.random() * shapes.length)],
        color: colors[Math.floor(Math.random() * colors.length)]
    };
    
    // Ensure variety in options
    const finalOptions = [{ ...target, id: "correct" }, wrong1, wrong2].sort(() => Math.random() - 0.5);
    setOptionsList(finalOptions);
    setRoundStartTime(Date.now());
  }, [difficulty]);

  const startGame = useCallback(() => {
    setResults([]);
    setCurrentRound(0);
    setStatus("playing");
    generateRound();
  }, [generateRound]);

  const handleOptionSelect = useCallback((element: PatternElement) => {
    if (status !== "playing" || feedback?.show) return;

    const rt = Date.now() - roundStartTime;
    const isCorrect = element.id === "correct";

    setFeedback({ show: true, correct: isCorrect });
    setResults(prev => [...prev, { rt, correct: isCorrect }]);

    setTimeout(() => {
      setFeedback(null);
      if (currentRound + 1 < roundsCount) {
        setCurrentRound((prev: number) => prev + 1);
        generateRound();
      } else {
        setStatus("finished");
      }
    }, 800);
  }, [status, feedback, roundStartTime, currentRound, roundsCount, generateRound]);

  const getFinalMetrics = useCallback(() => {
    const correctCount = results.filter(r => r.correct).length;
    const accuracy = (correctCount / roundsCount) * 100;
    const avgRt = results.length > 0 ? results.reduce((acc, r) => acc + r.rt, 0) / results.length : 0;
    
    // Scoring logic
    const speedScore = Math.max(0, 100 - (avgRt / 50)); // -1 point every 50ms
    const finalScore = Math.round((accuracy * 0.8) + (speedScore * 0.2));

    return {
      total: Math.max(0, Math.min(100, finalScore)),
      accuracy,
      averageResponseTime: Math.round(avgRt),
      correctCount,
      totalCount: roundsCount
    };
  }, [results, roundsCount]);

  return {
    status,
    currentRound,
    sequence,
    options_list,
    feedback,
    startGame,
    handleOptionSelect,
    getFinalMetrics,
    roundsCount
  };
}
