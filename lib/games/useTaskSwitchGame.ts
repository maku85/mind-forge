"use client";

import { useState, useCallback } from "react";

export type TaskSwitchStatus = "idle" | "playing" | "finished";
export type TaskRule = "color" | "shape";

export type TaskShape = "circle" | "square" | "triangle";

export interface TaskStimulus {
  id: string;
  shape: TaskShape;
  color: string;
  colorName: string;
}

export interface TaskSwitchOptions {
  roundsCount?: number;
  switchProbability?: number;
}

// Module-level so generateRound keeps a stable identity
const shapes: TaskShape[] = ["circle", "square", "triangle"];
// `bg` holds an SVG fill class; name is the key of the colour word in the Stroop messages
const colors = [
  { name: "Blue", bg: "fill-blue-500" },
  { name: "Red", bg: "fill-red-500" },
  { name: "Green", bg: "fill-emerald-500" },
  { name: "Yellow", bg: "fill-amber-500" }
];

function pickOther<T>(list: T[], not: T): T {
  const rest = list.filter(x => x !== not);
  return rest[Math.floor(Math.random() * rest.length)];
}

export function useTaskSwitchGame(options: TaskSwitchOptions = {}) {
  const { roundsCount = 10, switchProbability = 0.4 } = options;

  const [status, setStatus] = useState<TaskSwitchStatus>("idle");
  const [currentRound, setCurrentRound] = useState(0);
  const [currentRule, setCurrentRule] = useState<TaskRule>("color");
  const [currentStimulus, setCurrentStimulus] = useState<TaskStimulus | null>(null);
  const [choices, setChoices] = useState<TaskStimulus[]>([]);
  const [results, setResults] = useState<{ rt: number; correct: boolean; rule: TaskRule; ruleSwitched: boolean }[]>([]);
  const [roundStartTime, setRoundStartTime] = useState(0);
  const [feedback, setFeedback] = useState<{ show: boolean; correct: boolean } | null>(null);


  const generateRound = useCallback((prevRule: TaskRule, isFirst = false) => {
    // 1. Decide if we switch the rule
    let nextRule = prevRule;
    if (!isFirst && Math.random() < switchProbability) {
      nextRule = prevRule === "color" ? "shape" : "color";
    }
    setCurrentRule(nextRule);

    // 2. Generate target stimulus
    const targetShape = shapes[Math.floor(Math.random() * shapes.length)];
    const targetColor = colors[Math.floor(Math.random() * colors.length)];
    const target: TaskStimulus = {
      id: "target",
      shape: targetShape,
      color: targetColor.bg,
      colorName: targetColor.name
    };
    setCurrentStimulus(target);

    // 3. Generate choices (two options)
    // One matches the target in color, the other in shape
    const matchColor: TaskStimulus = {
      id: "choice-color",
      shape: pickOther(shapes, targetShape),
      color: targetColor.bg,
      colorName: targetColor.name
    };

    const otherColor = pickOther(colors, targetColor);
    const matchShape: TaskStimulus = {
      id: "choice-shape",
      shape: targetShape,
      color: otherColor.bg,
      colorName: otherColor.name
    };

    const shuffledChoices = [matchColor, matchShape].sort(() => Math.random() - 0.5);
    setChoices(shuffledChoices);
    setRoundStartTime(Date.now());
  }, [switchProbability]);

  const startGame = useCallback(() => {
    setResults([]);
    setCurrentRound(0);
    setStatus("playing");
    generateRound("color", true);
  }, [generateRound]);

  const handleChoice = useCallback((choice: TaskStimulus) => {
    if (status !== "playing" || feedback?.show) return;

    const rt = Date.now() - roundStartTime;
    const isCorrect = (currentRule === "color" && choice.id === "choice-color") ||
      (currentRule === "shape" && choice.id === "choice-shape");

    setFeedback({ show: true, correct: isCorrect });
    const lastResult = results[results.length - 1];
    const ruleSwitched = lastResult ? currentRule !== lastResult.rule : false;

    setResults(prev => [...prev, { rt, correct: isCorrect, rule: currentRule, ruleSwitched }]);

    setTimeout(() => {
      setFeedback(null);
      if (currentRound + 1 < roundsCount) {
        setCurrentRound((prev: number) => prev + 1);
        generateRound(currentRule);
      } else {
        setStatus("finished");
      }
    }, 600);
  }, [status, feedback, roundStartTime, currentRound, roundsCount, currentRule, generateRound, results]);

  const getFinalMetrics = useCallback(() => {
    const correctCount = results.filter(r => r.correct).length;
    const accuracy = (correctCount / roundsCount) * 100;
    const avgRt = results.length > 0 ? results.reduce((acc, r) => acc + r.rt, 0) / results.length : 0;

    // Switch cost: mean RT on switch trials minus mean RT on repeat trials
    const meanRt = (rs: typeof results) => rs.reduce((acc, r) => acc + r.rt, 0) / rs.length;
    const switchRounds = results.filter(r => r.ruleSwitched);
    const repeatRounds = results.filter(r => !r.ruleSwitched);
    const switchCost = switchRounds.length > 0 && repeatRounds.length > 0
      ? meanRt(switchRounds) - meanRt(repeatRounds)
      : 0;

    // Scoring logic
    const speedScore = Math.max(0, 100 - (avgRt / 30));
    const finalScore = Math.round((accuracy * 0.7) + (speedScore * 0.3));

    return {
      total: Math.max(0, Math.min(100, finalScore)),
      accuracy,
      averageResponseTime: Math.round(avgRt),
      switchCost: Math.max(0, Math.round(switchCost)),
      correctCount,
      totalCount: roundsCount
    };
  }, [results, roundsCount]);

  return {
    status,
    currentRound,
    currentRule,
    currentStimulus,
    choices,
    feedback,
    startGame,
    handleChoice,
    getFinalMetrics,
    roundsCount
  };
}
