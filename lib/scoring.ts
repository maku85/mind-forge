"use client";

import { useState, useCallback, useEffect } from "react";
import { getScore, saveScore } from "./storage";

export function useScoring(gameId: string) {
  const [currentScore, setCurrentScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [history, setHistory] = useState<number[]>([]);

  // Carica il record migliore (best score) dal device al primo mount
  useEffect(() => {
    const data = getScore(gameId);
    // Use an asynchronous task to avoid cascading render warnings 
    // and hydration issues in Next.js
    setTimeout(() => {
      setBestScore(data.best);
      setHistory(data.history || []);
    }, 0);
  }, [gameId]);

  const updateScore = useCallback((newScore: number) => {
    setCurrentScore(newScore);
  }, []);

  const finalizeScore = useCallback((finalScore: number) => {
    const newData = saveScore(gameId, finalScore);
    setCurrentScore(newData.latest);
    setBestScore(newData.best);
    setHistory(newData.history || []);
    return newData;
  }, [gameId]);

  const resetScore = useCallback(() => {
    setCurrentScore(0);
  }, []);

  return {
    currentScore,
    bestScore,
    history,
    updateScore,
    finalizeScore,
    resetScore
  };
}

export interface CompositeScoreConfig {
  hits: number;
  misses: number;
  falseAlarms: number;
  correctRejections: number;
  reactionTimes: number[]; // ms
  maxTargetReactionTimeMs?: number; // threshold for speed score penalty
}

export function calculateCompositeAccuracyScore({
  hits,
  misses,
  falseAlarms,
  correctRejections,
  reactionTimes,
  maxTargetReactionTimeMs = 800
}: CompositeScoreConfig): { total: number, accuracy: number, inhibition: number, avgReactionTimeMs: number } {
  const totalGo = hits + misses;
  const totalNoGo = falseAlarms + correctRejections;
  
  // 1. Accuracy
  const accuracy = totalGo > 0 ? hits / totalGo : 1; 
  
  // 2. Inhibition
  const inhibition = totalNoGo > 0 ? correctRejections / totalNoGo : 1; 
  
  // 3. Reaction Time
  let avgReactionTimeMs = 0;
  let speedScore = 1;
  if (reactionTimes.length > 0) {
    const sum = reactionTimes.reduce((a, b) => a + b, 0);
    avgReactionTimeMs = Math.round(sum / reactionTimes.length);
    speedScore = Math.max(0, 1 - (avgReactionTimeMs / (maxTargetReactionTimeMs * 1.5)));
  }

  // Weightings: 40% Accuracy, 45% Inhibition, 15% Speed
  const totalScoreRaw = (accuracy * 40) + (inhibition * 45) + (speedScore * 15);
  
  return {
    total: Math.max(0, Math.round(totalScoreRaw)), // 0-100 scale
    accuracy: Math.round(accuracy * 100),
    inhibition: Math.round(inhibition * 100),
    avgReactionTimeMs
  };
}
