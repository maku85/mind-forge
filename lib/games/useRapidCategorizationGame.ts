"use client";

import { useState, useCallback, useRef, useEffect } from "react";

export type RapidStimulus = {
  id: string;
  value: number;
  category: "even" | "odd";
};

export type RapidFeedback = {
  show: boolean;
  correct?: boolean;
};

export type RapidOptions = {
  roundsCount?: number;
  timeLimit?: number;
  interStimulusInterval?: number;
};

export function useRapidCategorizationGame(options: RapidOptions = {}) {
  const { 
    roundsCount = 15, 
    timeLimit = 2000,
    interStimulusInterval = 500
  } = options;

  const [status, setStatus] = useState<"idle" | "playing" | "finished">("idle");
  const [currentRound, setCurrentRound] = useState(0);
  const [stimuli, setStimuli] = useState<RapidStimulus[]>([]);
  const [feedback, setFeedback] = useState<RapidFeedback>({ show: false });
  const [responses, setResponses] = useState<{ correct: boolean; responseTime: number }[]>([]);
  
  const startTimeRef = useRef<number>(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startGame = useCallback(() => {
    const newStimuli: RapidStimulus[] = [];
    for (let i = 0; i < roundsCount; i++) {
        const value = Math.floor(Math.random() * 99) + 1;
        newStimuli.push({
            id: `round-${i}`,
            value,
            category: value % 2 === 0 ? "even" : "odd"
        });
    }
    
    setStimuli(newStimuli);
    setResponses([]);
    setCurrentRound(0);
    setFeedback({ show: false });
    setStatus("playing");
    startTimeRef.current = Date.now();
  }, [roundsCount]);

  const handleResponse = useCallback((category: "even" | "odd") => {
    if (status !== "playing" || feedback.show) return;

    const responseTime = Date.now() - startTimeRef.current;
    const correct = category === stimuli[currentRound].category;

    setFeedback({ show: true, correct });
    setResponses(prev => [...prev, { correct, responseTime }]);

    if (timerRef.current) clearTimeout(timerRef.current);

    setTimeout(() => {
        setFeedback({ show: false });
        if (currentRound + 1 < roundsCount) {
            setCurrentRound(prev => prev + 1);
            startTimeRef.current = Date.now();
        } else {
            setStatus("finished");
        }
    }, interStimulusInterval);
  }, [status, currentRound, stimuli, roundsCount, feedback.show, interStimulusInterval]);

  // Auto-fail if time runs out
  useEffect(() => {
    if (status === "playing" && !feedback.show) {
      timerRef.current = setTimeout(() => {
        handleResponse(stimuli[currentRound].category === "even" ? "odd" : "even"); // Force incorrect/timeout
      }, timeLimit);
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [status, currentRound, stimuli, timeLimit, feedback.show, handleResponse]);

  const getFinalMetrics = useCallback(() => {
    const total = responses.length;
    const correctCount = responses.filter(r => r.correct).length;
    const accuracy = total > 0 ? (correctCount / total) * 100 : 0;
    
    const avgResponseTime = total > 0 
      ? responses.reduce((acc, r) => acc + r.responseTime, 0) / total 
      : 0;

    // Score: combine accuracy with a strong speed multiplier
    // Target speed: < 800ms for full bonus
    const speedFactor = Math.max(0, (2000 - avgResponseTime) / 1200);
    const totalScore = Math.min(100, Math.max(0, Math.round(accuracy * (0.5 + 0.5 * speedFactor))));

    return {
      total: totalScore,
      accuracy,
      avgResponseTime: Math.round(avgResponseTime),
      correctCount,
      totalRounds: total
    };
  }, [responses]);

  return {
    status,
    currentRound,
    totalRounds: roundsCount,
    currentStimulus: stimuli[currentRound],
    feedback,
    timeLimit,
    startGame,
    handleResponse,
    getFinalMetrics
  };
}
