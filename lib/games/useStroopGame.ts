"use client";

import { useState, useCallback, useRef, } from "react";

export type StroopStimulus = {
  id: string;
  word: string;
  colorClass: string;
  colorName: string; // The correct answer (the color of the ink)
  isCongruent: boolean;
};

export type StroopFeedback = {
  show: boolean;
  correct?: boolean;
};

export type StroopOptions = {
  roundsCount?: number;
  incongruenceRatio?: number; // 0.0 to 1.0
};

const COLOR_MAP = [
  { name: "RED", class: "text-red-500", bgClass: "bg-red-500" },
  { name: "BLUE", class: "text-blue-500", bgClass: "bg-blue-500" },
  { name: "GREEN", class: "text-emerald-500", bgClass: "bg-emerald-500" },
  { name: "YELLOW", class: "text-amber-500", bgClass: "bg-amber-500" },
];

export function useStroopGame(options: StroopOptions = {}) {
  const {
    roundsCount = 10,
    incongruenceRatio = 0.7
  } = options;

  const [status, setStatus] = useState<"idle" | "playing" | "finished">("idle");
  const [currentRound, setCurrentRound] = useState(0);
  const [stimuli, setStimuli] = useState<StroopStimulus[]>([]);
  const [feedback, setFeedback] = useState<StroopFeedback>({ show: false });
  const [responses, setResponses] = useState<{ correct: boolean; responseTime: number; isCongruent: boolean }[]>([]);

  const startTimeRef = useRef<number>(0);

  const startGame = useCallback(() => {
    const newStimuli: StroopStimulus[] = [];
    for (let i = 0; i < roundsCount; i++) {
      const isCongruent = Math.random() > incongruenceRatio;
      const mainColorIdx = Math.floor(Math.random() * COLOR_MAP.length);

      if (isCongruent) {
        newStimuli.push({
          id: `round-${i}`,
          word: COLOR_MAP[mainColorIdx].name,
          colorClass: COLOR_MAP[mainColorIdx].class,
          colorName: COLOR_MAP[mainColorIdx].name,
          isCongruent: true
        });
      } else {
        let inkColorIdx: number;
        do {
          inkColorIdx = Math.floor(Math.random() * COLOR_MAP.length);
        } while (inkColorIdx === mainColorIdx);

        newStimuli.push({
          id: `round-${i}`,
          word: COLOR_MAP[mainColorIdx].name,
          colorClass: COLOR_MAP[inkColorIdx].class,
          colorName: COLOR_MAP[inkColorIdx].name,
          isCongruent: false
        });
      }
    }

    setStimuli(newStimuli);
    setResponses([]);
    setCurrentRound(0);
    setFeedback({ show: false });
    setStatus("playing");
    startTimeRef.current = Date.now();
  }, [roundsCount, incongruenceRatio]);

  const handleResponse = useCallback((selectedColorName: string) => {
    if (status !== "playing") return;

    const responseTime = Date.now() - startTimeRef.current;
    const currentStim = stimuli[currentRound];
    const correct = selectedColorName === currentStim.colorName;

    setFeedback({ show: true, correct });
    setResponses(prev => [...prev, {
      correct,
      responseTime,
      isCongruent: currentStim.isCongruent
    }]);

    setTimeout(() => {
      setFeedback({ show: false });
      if (currentRound + 1 < roundsCount) {
        setCurrentRound(prev => prev + 1);
        startTimeRef.current = Date.now();
      } else {
        setStatus("finished");
      }
    }, 600);
  }, [status, currentRound, stimuli, roundsCount]);

  const getFinalMetrics = useCallback(() => {
    const total = responses.length;
    const correctCount = responses.filter(r => r.correct).length;
    const incongruentResponses = responses.filter(r => !r.isCongruent);
    const incongruentCorrect = incongruentResponses.filter(r => r.correct).length;

    const accuracy = total > 0 ? (correctCount / total) * 100 : 0;
    const incongruentAccuracy = incongruentResponses.length > 0
      ? (incongruentCorrect / incongruentResponses.length) * 100
      : accuracy;

    const avgResponseTime = total > 0
      ? responses.reduce((acc, r) => acc + r.responseTime, 0) / total
      : 0;

    // Stroop interference: extra time needed when word and ink conflict (correct trials only)
    const meanRt = (rs: typeof responses) => rs.reduce((acc, r) => acc + r.responseTime, 0) / rs.length;
    const correctCongruent = responses.filter(r => r.correct && r.isCongruent);
    const correctIncongruent = responses.filter(r => r.correct && !r.isCongruent);
    const interference = correctCongruent.length > 0 && correctIncongruent.length > 0
      ? Math.round(meanRt(correctIncongruent) - meanRt(correctCongruent))
      : null;

    // Weighted score: favor accuracy on incongruent stimuli
    const baseScore = (accuracy * 0.4) + (incongruentAccuracy * 0.6);
    const speedBonus = Math.max(0, (2000 - avgResponseTime) / 20);
    const totalScore = Math.min(100, Math.max(0, Math.round(baseScore + (accuracy > 70 ? speedBonus : 0))));

    return {
      total: totalScore,
      accuracy,
      incongruentAccuracy,
      avgResponseTime: Math.round(avgResponseTime),
      interference,
      correctCount,
      totalRounds: total
    };
  }, [responses]);

  return {
    status,
    currentRound,
    totalRounds: roundsCount,
    currentStimulus: stimuli[currentRound],
    options: COLOR_MAP,
    feedback,
    startGame,
    handleResponse,
    getFinalMetrics
  };
}
