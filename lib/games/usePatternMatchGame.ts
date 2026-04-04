"use client";

import { useState, useCallback } from "react";

export type PatternMatchStatus = "idle" | "playing" | "finished";

export interface PatternElement {
  id: string;
  icon: string;   // lucide icon name, or "placeholder"
  color: string;  // tailwind text-color class
}

export interface PatternMatchOptions {
  roundsCount?: number;
  difficulty?: "easy" | "medium" | "hard";
}

const ICONS = [
  "Star", "Heart", "Zap", "Flame", "Leaf", "Gem",
  "Crown", "Shield", "Bell", "Moon", "Sun", "Droplet",
  "Snowflake", "Compass", "Diamond", "Award",
];

const COLORS = [
  "text-blue-500",
  "text-red-500",
  "text-emerald-500",
  "text-amber-500",
  "text-purple-500",
  "text-pink-500",
];

type PatternDef = { period: number; indices: number[] };

const PATTERNS: Record<string, PatternDef> = {
  AB:   { period: 2, indices: [0, 1] },
  ABB:  { period: 3, indices: [0, 1, 1] },
  ABC:  { period: 3, indices: [0, 1, 2] },
  ABBA: { period: 4, indices: [0, 1, 1, 0] },
  AABB: { period: 4, indices: [0, 0, 1, 1] },
  ABBC: { period: 4, indices: [0, 1, 1, 2] },
};

const DIFFICULTY_PATTERNS: Record<string, string[]> = {
  easy:   ["AB", "ABB"],
  medium: ["ABB", "ABC"],
  hard:   ["ABC", "ABBA", "AABB", "ABBC"],
};

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickN<T>(arr: T[], n: number): T[] {
  return [...arr].sort(() => Math.random() - 0.5).slice(0, n);
}

export function usePatternMatchGame(options: PatternMatchOptions = {}) {
  const { roundsCount = 6, difficulty = "easy" } = options;

  const [status, setStatus] = useState<PatternMatchStatus>("idle");
  const [currentRound, setCurrentRound] = useState(0);
  const [sequence, setSequence] = useState<PatternElement[]>([]);
  const [options_list, setOptionsList] = useState<PatternElement[]>([]);
  const [results, setResults] = useState<{ rt: number; correct: boolean }[]>([]);
  const [roundStartTime, setRoundStartTime] = useState(0);
  const [feedback, setFeedback] = useState<{ show: boolean; correct: boolean } | null>(null);

  const generateRound = useCallback(() => {
    const seqLength = 6;
    const patternName = pick(DIFFICULTY_PATTERNS[difficulty]);
    const pattern = PATTERNS[patternName];

    const numBase = Math.max(...pattern.indices) + 1;
    const selectedIcons = pickN(ICONS, numBase);
    const selectedColors = pickN(COLORS, numBase);

    const baseElements = selectedIcons.map((icon, i) => ({
      icon,
      color: selectedColors[i],
    }));

    // Build full sequence from pattern
    const seq: PatternElement[] = Array.from({ length: seqLength }, (_, i) => {
      const baseIdx = pattern.indices[i % pattern.period];
      return { ...baseElements[baseIdx], id: `seq-${i}` };
    });

    // Last element becomes the placeholder (target)
    const target = { ...seq[seqLength - 1] };
    seq[seqLength - 1] = { icon: "placeholder", color: "", id: `seq-${seqLength - 1}` };
    setSequence(seq);

    // Plausible distractors: same icon/wrong color, wrong icon/same color
    const otherIcons = ICONS.filter((ic) => ic !== target.icon);
    const otherColors = COLORS.filter((c) => c !== target.color);

    const distractor1: PatternElement = {
      id: "opt-1",
      icon: target.icon,
      color: pick(otherColors),
    };
    const distractor2: PatternElement = {
      id: "opt-2",
      icon: pick(otherIcons),
      color: target.color,
    };

    const opts = [{ ...target, id: "correct" }, distractor1, distractor2]
      .sort(() => Math.random() - 0.5);

    setOptionsList(opts);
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
    setResults((prev) => [...prev, { rt, correct: isCorrect }]);

    setTimeout(() => {
      setFeedback(null);
      if (currentRound + 1 < roundsCount) {
        setCurrentRound((prev) => prev + 1);
        generateRound();
      } else {
        setStatus("finished");
      }
    }, 800);
  }, [status, feedback, roundStartTime, currentRound, roundsCount, generateRound]);

  const getFinalMetrics = useCallback(() => {
    const correctCount = results.filter((r) => r.correct).length;
    const accuracy = (correctCount / roundsCount) * 100;
    const avgRt = results.length > 0
      ? results.reduce((acc, r) => acc + r.rt, 0) / results.length
      : 0;

    const speedScore = Math.max(0, 100 - avgRt / 50);
    const finalScore = Math.round(accuracy * 0.8 + speedScore * 0.2);

    return {
      total: Math.max(0, Math.min(100, finalScore)),
      accuracy,
      averageResponseTime: Math.round(avgRt),
      correctCount,
      totalCount: roundsCount,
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
    roundsCount,
  };
}
