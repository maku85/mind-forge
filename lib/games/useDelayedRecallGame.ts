"use client";

import { useState, useCallback, useMemo } from 'react';

export type DelayedRecallStatus = 'idle' | 'playing' | 'finished';

export interface DelayedRecallOptions {
  targets: string[];
  poolSize?: number;
}

export function useDelayedRecallGame(options: DelayedRecallOptions) {
  const { targets = [], poolSize = 12 } = options;

  const [status, setStatus] = useState<DelayedRecallStatus>('idle');
  const [selected, setSelected] = useState<string[]>([]);
  const [results, setResults] = useState<any>(null);

  // Pool of common distractors (different from targets)
  const distractorPool = useMemo(() => {
     const all = [
       "Vento", "Tavolo", "Smeraldo", "Lampada", "Sentiero", 
       "Quadro", "Orologio", "Girasole", "Bussola", "Specchio",
       "Nuvola", "Ponte", "Castello", "Viaggio", "Sogno",
       "Chiave", "Delfino", "Foresta", "Montagna", "Melodia"
     ];
     // Filter out targets
     const filtered = all.filter(word => !targets.includes(word));
     return filtered;
  }, [targets]);

  // The choices presented to the user (targets + distractors)
  const choices = useMemo(() => {
     const distractorsNeeded = Math.max(0, poolSize - targets.length);
     const shuffledDistractors = [...distractorPool].sort(() => Math.random() - 0.5).slice(0, distractorsNeeded);
     const all = [...targets, ...shuffledDistractors];
     return all.sort(() => Math.random() - 0.5);
  }, [targets, distractorPool, poolSize]);

  const toggleSelection = useCallback((word: string) => {
    if (status !== 'playing') return;
    setSelected(prev => 
      prev.includes(word) ? prev.filter(w => w !== word) : [...prev, word]
    );
  }, [status]);

  const startGame = useCallback(() => {
    setStatus('playing');
    setSelected([]);
    setResults(null);
  }, []);

  const submitRecall = useCallback(() => {
    if (status !== 'playing') return;

    const hits = selected.filter(w => targets.includes(w)).length;
    const intruders = selected.filter(w => !targets.includes(w)).length;
    const misses = targets.length - hits;

    // Scoring: 
    // Accuracy = max(0, (hits - intruders) / targets.length) * 100
    const accuracy = Math.max(0, (hits - intruders) / targets.length) * 100;
    const finalScore = Math.round(accuracy);

    const finalMetrics = {
      total: finalScore,
      hits,
      misses,
      intruders,
      accuracy: Math.round((hits / targets.length) * 100)
    };

    setResults(finalMetrics);
    setStatus('finished');
    return finalMetrics;
  }, [status, selected, targets]);

  return {
    status,
    choices,
    selected,
    results,
    toggleSelection,
    startGame,
    submitRecall
  };
}
